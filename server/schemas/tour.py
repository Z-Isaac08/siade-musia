from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from .artwork import Artwork

class TourArtworkBase(BaseModel):
    artwork_id: int
    order: int

class TourArtworkCreate(TourArtworkBase):
    pass

class TourArtwork(TourArtworkBase):
    id: int
    artwork: Artwork

    model_config = ConfigDict(from_attributes=True)

class TourBase(BaseModel):
    name: str
    description: Optional[str] = None
    estimated_duration: Optional[int] = None

class TourCreate(TourBase):
    artworks: List[TourArtworkCreate]

class TourUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    estimated_duration: Optional[int] = None

class Tour(TourBase):
    id: int
    artworks: List[TourArtwork]

    model_config = ConfigDict(from_attributes=True)
