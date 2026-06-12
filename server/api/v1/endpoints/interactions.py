from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from server.db.database import SessionLocal
from server.models.models import Interaction, User
from server.schemas.interaction import Interaction as InteractionSchema, InteractionCreate
from server.api.v1.deps import get_current_user

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[InteractionSchema])
def get_interactions(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get visitor interaction history.
    """
    return db.query(Interaction).order_by(Interaction.timestamp.desc()).offset(skip).limit(limit).all()

@router.post("/", response_model=InteractionSchema)
def create_interaction(
    interaction_in: InteractionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Log a new visitor interaction (Question/Answer).
    """
    db_interaction = Interaction(
        robot_id=interaction_in.robot_id,
        artwork_id=interaction_in.artwork_id,
        visitor_question=interaction_in.visitor_question,
        ai_response=interaction_in.ai_response
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction
