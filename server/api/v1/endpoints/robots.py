from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from server.db.database import SessionLocal
from server.models.models import Robot, User, AuditLog
from server.schemas.robot import Robot as RobotSchema, RobotCreate, RobotUpdate
from server.api.v1.deps import get_current_user, get_current_active_admin

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[RobotSchema])
def get_robots(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all robots in the fleet with pagination, including latest telemetry coords.
    """
    from server.models.models import Telemetry
    from sqlalchemy import desc

    robots = db.query(Robot).offset(skip).limit(limit).all()
    
    # 🧬 Flatten latest telemetry into the response
    for r in robots:
        latest = db.query(Telemetry).filter(Telemetry.robot_id == r.id).order_by(desc(Telemetry.timestamp)).first()
        if latest:
            r.x = latest.pos_x or 0.0
            r.y = latest.pos_y or 0.0
        else:
            r.x = 0.0
            r.y = 0.0

    return robots

@router.get("/{robot_id}", response_model=RobotSchema)
def get_robot(
    robot_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed information for a specific robot.
    """
    robot = db.query(Robot).filter(Robot.id == robot_id).first()
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    return robot

@router.post("/", response_model=RobotSchema, status_code=status.HTTP_201_CREATED)
def create_robot(
    robot_in: RobotCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Register a new robot in the fleet.
    Restricted to Admins only.
    """
    # Check if ID (Serial) already exists
    existing = db.query(Robot).filter(Robot.id == robot_in.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Robot ID already registered")

    # Create robot
    db_robot = Robot(
        id=robot_in.id,
        name=robot_in.name,
        model=robot_in.model,
        status=robot_in.status, # Defaults to 'disabled' as per schema
        battery_level=robot_in.battery_level,
        firmware_version=robot_in.firmware_version
    )
    db.add(db_robot)

    # Create Audit Log
    db_log = AuditLog(
        user_id=current_admin.id,
        action="robot_register",
        description=f"Admin registered new robot: {db_robot.id} ({db_robot.name})",
        target_id=db_robot.id
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_robot)

    return db_robot

@router.patch("/{robot_id}", response_model=RobotSchema)
def update_robot(
    robot_id: str,
    robot_in: RobotUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Update robot metadata or status.
    Restricted to Admins only.
    """
    db_robot = db.query(Robot).filter(Robot.id == robot_id).first()
    if not db_robot:
        raise HTTPException(status_code=404, detail="Robot not found")

    # Track changes for audit
    update_data = robot_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_robot, field, value)

    # 🧬 Sync X/Y to Telemetry if provided (SIADE-V1 simulation support)
    if 'x' in update_data or 'y' in update_data:
        from server.models.models import Telemetry
        new_telemetry = Telemetry(
            robot_id=robot_id,
            pos_x=update_data.get('x'),
            pos_y=update_data.get('y'),
            battery_level=db_robot.battery_level
        )
        db.add(new_telemetry)

    # Create Audit Log
    db_log = AuditLog(
        user_id=current_admin.id,
        action="robot_update",
        description=f"Admin updated robot {robot_id}: {list(update_data.keys())}",
        target_id=robot_id
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_robot)

    return db_robot

@router.delete("/{robot_id}")
def delete_robot(
    robot_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Unregister and remove a robot from the fleet.
    Restricted to Admins only.
    """
    db_robot = db.query(Robot).filter(Robot.id == robot_id).first()
    if not db_robot:
        raise HTTPException(status_code=404, detail="Robot not found")

    # Create Audit Log
    db_log = AuditLog(
                user_id=current_admin.id,
        action="robot_delete",
        description=f"Admin removed robot: {robot_id}",
        target_id=robot_id
    )
    db.add(db_log)

    db.delete(db_robot)
    db.commit()

    return {"message": f"Robot {robot_id} successfully removed"}
