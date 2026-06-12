from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class InteractionBase(BaseModel):
    robot_id: str
    artwork_id: Optional[int] = None
    visitor_question: str
    ai_response: Optional[str] = None

class InteractionCreate(InteractionBase):
    pass

class Interaction(InteractionBase):
    id: int
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
