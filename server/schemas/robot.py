from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime

class RobotBase(BaseModel):
    id: str = Field(..., pattern="^(MS|CIV)-.*", description="Robot ID must start with MS- or CIV-")
    name: str
    model: Optional[str] = None
    status: str = "idle"
    battery_level: float = 100.0
    firmware_version: Optional[str] = None

class RobotCreate(RobotBase):
    pass

class RobotUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    battery_level: Optional[float] = None
    firmware_version: Optional[str] = None

class Robot(RobotBase):
    x: float = 0.0
    y: float = 0.0
    last_connection: Optional[datetime] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
