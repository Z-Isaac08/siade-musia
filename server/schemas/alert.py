from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class AlertBase(BaseModel):
    robot_id: str
    level: str  # INFO, WARNING, ERROR, CRITICAL
    category: str = "HEALTH" # HEALTH, SECURITY
    message: str
    source: Optional[str] = None

class AlertCreate(AlertBase):
    pass

class AlertUpdate(BaseModel):
    is_resolved: bool

class Alert(AlertBase):
    id: int
    timestamp: datetime
    is_resolved: bool

    model_config = ConfigDict(from_attributes=True)
