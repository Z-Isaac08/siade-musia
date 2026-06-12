from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from server.db.database import SessionLocal
from server.models.models import Artwork, Narration, User, AuditLog
from server.schemas.artwork import Artwork as ArtworkSchema, ArtworkCreate, ArtworkUpdate, NarrationCreate, Narration as NarrationSchema
from server.api.v1.deps import get_current_user, get_current_active_admin

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[ArtworkSchema])
def get_artworks(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all artworks in the museum.
    """
    artworks = db.query(Artwork).offset(skip).limit(limit).all()
    return artworks

@router.get("/{artwork_id}", response_model=ArtworkSchema)
def get_artwork(
    artwork_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed information for a specific artwork.
    """
    artwork = db.query(Artwork).filter(Artwork.id == artwork_id).first()
    if not artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")
    return artwork

@router.post("/", response_model=ArtworkSchema, status_code=status.HTTP_201_CREATED)
def create_artwork(
    artwork_in: ArtworkCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Register a new artwork. Restricted to Admins only.
    """
    db_artwork = Artwork(
        title=artwork_in.title,
        artist=artwork_in.artist,
        description=artwork_in.description,
        rfid_tag=artwork_in.rfid_tag,
        pos_x=artwork_in.pos_x,
        pos_y=artwork_in.pos_y
    )
    db.add(db_artwork)
    db.commit()
    db.refresh(db_artwork)

    # Audit Log
    db_log = AuditLog(
        user_id=current_admin.id,
        action="artwork_create",
        description=f"Admin created artwork: {db_artwork.title}",
        target_id=str(db_artwork.id)
    )
    db.add(db_log)
    db.commit()

    return db_artwork

@router.post("/{artwork_id}/narrations", response_model=NarrationSchema)
def add_narration(
    artwork_id: int,
    narration_in: NarrationCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Add a new narration version to an artwork.
    """
    artwork = db.query(Artwork).filter(Artwork.id == artwork_id).first()
    if not artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")
    
    db_narration = Narration(
        artwork_id=artwork_id,
        version=narration_in.version,
        audio_url=narration_in.audio_url,
        text_content=narration_in.text_content
    )
    db.add(db_narration)
    db.commit()
    db.refresh(db_narration)
    return db_narration

@router.patch("/{artwork_id}", response_model=ArtworkSchema)
def update_artwork(
    artwork_id: int,
    artwork_in: ArtworkUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Update artwork metadata.
    """
    db_artwork = db.query(Artwork).filter(Artwork.id == artwork_id).first()
    if not db_artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")

    update_data = artwork_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_artwork, field, value)

    db.commit()
    db.refresh(db_artwork)
    return db_artwork

@router.delete("/{artwork_id}")
def delete_artwork(
    artwork_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Delete an artwork.
    """
    db_artwork = db.query(Artwork).filter(Artwork.id == artwork_id).first()
    if not db_artwork:
        raise HTTPException(status_code=404, detail="Artwork not found")

    db.delete(db_artwork)
    db.commit()
    return {"message": "Artwork deleted"}
