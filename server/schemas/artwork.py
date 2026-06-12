from pydantic import BaseModel, ConfigDict
from typing import Optional, List

class NarrationBase(BaseModel):
    version: str = "STANDARD"
    audio_url: Optional[str] = None
    text_content: Optional[str] = None

class NarrationCreate(NarrationBase):
    pass

class Narration(NarrationBase):
    id: int
    artwork_id: int

    model_config = ConfigDict(from_attributes=True)

class ArtworkBase(BaseModel):
    title: str
    artist: Optional[str] = None
    description: Optional[str] = None
    rfid_tag: Optional[str] = None
    pos_x: Optional[float] = None
    pos_y: Optional[float] = None

class ArtworkCreate(ArtworkBase):
    pass

class ArtworkUpdate(BaseModel):
    title: Optional[str] = None
    artist: Optional[str] = None
    description: Optional[str] = None
    rfid_tag: Optional[str] = None
    pos_x: Optional[float] = None
    pos_y: Optional[float] = None

class Artwork(ArtworkBase):
    id: int
    narrations: List[Narration] = []

    model_config = ConfigDict(from_attributes=True)
