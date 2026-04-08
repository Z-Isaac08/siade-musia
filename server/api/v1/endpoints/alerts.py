from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from server.db.database import SessionLocal
from server.models.models import Alert, Robot, User, AuditLog
from server.schemas.alert import Alert as AlertSchema, AlertCreate, AlertUpdate
from server.api.v1.deps import get_db, get_current_user

router = APIRouter()

@router.get("/", response_model=List[AlertSchema])
def get_alerts(
    skip: int = 0,
    limit: int = 100,
    robot_id: Optional[str] = None,
    is_resolved: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieve system alerts with optional filtering by robot or resolution status.
    """
    query = db.query(Alert)
    if robot_id:
        query = query.filter(Alert.robot_id == robot_id)
    if is_resolved is not None:
        query = query.filter(Alert.is_resolved == is_resolved)
    
    return query.order_by(Alert.timestamp.desc()).offset(skip).limit(limit).all()

@router.post("/", response_model=AlertSchema, status_code=status.HTTP_201_CREATED)
def create_alert(
    alert_in: AlertCreate,
    db: Session = Depends(get_db),
):
    """
    Report a new alert from a robot or the system.
    Supports basic auto-resolution logic based on the alert source.
    """
    # 🕵️ Auto-Resolution Recommendation Logic:
    # If a new alert of the same source arrives, and it's 'INFO', 
    # we might want to check if it's a 'RECOVERY' message to resolve others.
    
    # 1. Verification: Robot must exist
    robot = db.query(Robot).filter(Robot.id == alert_in.robot_id).first()
    if not robot:
        raise HTTPException(status_code=404, detail="Target robot not found")

    # 2. Logic: If the message indicates a 'RESET' or 'OK' state, 
    # auto-resolve previous alerts from the same source
    if "OK" in alert_in.message.upper() or "RESOLVED" in alert_in.message.upper():
        db.query(Alert).filter(
            Alert.robot_id == alert_in.robot_id,
            Alert.source == alert_in.source,
            Alert.is_resolved == False
        ).update({"is_resolved": True})
        db.commit()

    # 3. Create newly reported alert
    db_alert = Alert(
        robot_id=alert_in.robot_id,
        level=alert_in.level,
        message=alert_in.message,
        source=alert_in.source,
        is_resolved=False
    )
    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)
    
    return db_alert

@router.patch("/{alert_id}/resolve", response_model=AlertSchema)
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Manually mark an alert as resolved by an operator.
    """
    db_alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not db_alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    db_alert.is_resolved = True
    
    # Track the resolution in AuditLog
    db_log = AuditLog(
        user_id=current_user.id,
        action="alert_resolve",
        description=f"Operator {current_user.username} resolved alert: {db_alert.message}",
        target_id=str(db_alert.id)
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_alert)
    
    return db_alert
