from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class AuditLogBase(BaseModel):
    user_id: int
    action: str  # login, config_change, robot_command, etc.
    description: Optional[str] = None
    target_id: Optional[str] = None

class AuditLogCreate(AuditLogBase):
    pass

class AuditLog(AuditLogBase):
    id: int
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)
