from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any
from datetime import datetime

class TelemetryBase(BaseModel):
    robot_id: str
    pos_x: Optional[float] = None
    pos_y: Optional[float] = None
    pos_z: Optional[float] = None
    battery_level: Optional[float] = None
    cpu_usage: Optional[float] = None
    memory_usage: Optional[float] = None
    sensor_data: Optional[Dict[str, Any]] = None

class TelemetryCreate(TelemetryBase):
    pass

class Telemetry(TelemetryBase):
    id: int
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)
