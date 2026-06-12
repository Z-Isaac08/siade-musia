from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from server.db.database import SessionLocal
from server.models.models import Tour, TourArtwork, Artwork, User, AuditLog
from server.schemas.tour import Tour as TourSchema, TourCreate, TourUpdate
from server.api.v1.deps import get_current_user, get_current_active_admin

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[TourSchema])
def get_tours(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all available tours.
    """
    return db.query(Tour).offset(skip).limit(limit).all()

@router.post("/", response_model=TourSchema, status_code=status.HTTP_201_CREATED)
def create_tour(
    tour_in: TourCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Create a new guided tour with a sequence of artworks.
    """
    db_tour = Tour(
        name=tour_in.name,
        description=tour_in.description,
        estimated_duration=tour_in.estimated_duration
    )
    db.add(db_tour)
    db.commit()
    db.refresh(db_tour)

    for artwork_item in tour_in.artworks:
        db_tour_artwork = TourArtwork(
            tour_id=db_tour.id,
            artwork_id=artwork_item.artwork_id,
            order=artwork_item.order
        )
        db.add(db_tour_artwork)
    
    db.commit()
    db.refresh(db_tour)
    return db_tour

@router.get("/{tour_id}", response_model=TourSchema)
def get_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get a specific tour details.
    """
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    return tour

@router.delete("/{tour_id}")
def delete_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin)
):
    """
    Delete a tour.
    """
    db_tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not db_tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    
    db.delete(db_tour)
    db.commit()
    return {"message": "Tour deleted"}
