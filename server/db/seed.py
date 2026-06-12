import sys
import os

# 🛠️ Path Hack: Ensure the 'server' package is discoverable
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from server.db.database import SessionLocal, Base, engine
from server.models.models import (
    User, Robot, Telemetry, Alert, AuditLog, RefreshToken,
    Artwork, Narration, Tour, TourArtwork, Interaction
)
from server.core.security import get_password_hash

def seed_db():
    db: Session = SessionLocal()
    print("Cleaning database tables...")

    # 1. Truncate all tables in order of dependency
    try:
        db.query(RefreshToken).delete()
        db.query(AuditLog).delete()
        db.query(Alert).delete()
        db.query(Interaction).delete()
        db.query(Telemetry).delete()
        db.query(TourArtwork).delete()
        db.query(Tour).delete()
        db.query(Narration).delete()
        db.query(Artwork).delete()
        db.query(Robot).delete()
        db.query(User).delete()
        db.commit()
        print("Database cleaned successfully.")
    except Exception as e:
        print(f"Error cleaning DB: {e}")
        db.rollback()
        return

    print("Seeding initial MUSIA data...")

    # 2. Create Administrative Accounts
    admin = User(
        username="admin",
        email="curateur@musia.ci",
        full_name="Conservateur Musia CIV",
        hashed_password=get_password_hash("admin_musia_civ"),
        role="admin"
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    # 3. Create Robot Guides
    guides = [
        Robot(id="CIV-01", name="Guide Ebrie", model="Guide-V1", status="active", battery_level=98.0),
        Robot(id="CIV-02", name="Guide Baoule", model="Guide-V1", status="active", battery_level=85.0),
        Robot(id="CIV-03", name="Guide Senoufo", model="Guide-V2", status="charging", battery_level=15.0),
    ]
    db.add_all(guides)
    db.commit()

    # 4. Create Ivorian Artworks & Narrations
    zaouli = Artwork(
        title="Masque Zaouli",
        artist="Peuple Guro",
        description="Masque de danse traditionnelle du peuple Guro, celebre pour sa finesse et ses couleurs.",
        rfid_tag="TAG_ZAOULI",
        pos_x=2.5, pos_y=3.0
    )
    akwaba = Artwork(
        title="Statue Akwaba",
        artist="Artisanat Akan",
        description="Symbole de l'hospitalite ivoirienne, representant l'accueil chaleureux.",
        rfid_tag="TAG_AKWABA",
        pos_x=8.0, pos_y=2.5
    )
    kita = Artwork(
        title="Pagne Kita (Kenté)",
        artist="Tisserands de Toumodi",
        description="Tissu royal porte lors des grandes ceremonies en Cote d'Ivoire.",
        rfid_tag="TAG_KITA",
        pos_x=5.0, pos_y=7.0
    )
    db.add_all([zaouli, akwaba, kita])
    db.commit()
    db.refresh(zaouli)
    db.refresh(akwaba)

    narrations = [
        Narration(artwork_id=zaouli.id, version="STANDARD", text_content="Le Zaouli est a la fois un masque et une danse profane des populations Guro."),
        Narration(artwork_id=akwaba.id, version="STANDARD", text_content="Akwaba signifie Bienvenue en langue Akan, symbole fort de notre nation."),
    ]
    db.add_all(narrations)

    # 5. Create Ivorian Tours
    tour_masques = Tour(name="La Route des Masques", description="Un voyage a travers les rites et traditions des peuples de Cote d'Ivoire.", estimated_duration=60)
    db.add(tour_masques)
    db.commit()
    db.refresh(tour_masques)

    db.add(TourArtwork(tour_id=tour_masques.id, artwork_id=zaouli.id, order=1))

    # 6. Sample Interactions
    interactions = [
        Interaction(robot_id="CIV-01", artwork_id=zaouli.id, visitor_question="D'ou vient le Zaouli ?", ai_response="Le Zaouli est originaire du peuple Guro, dans le centre de la Cote d'Ivoire."),
        Interaction(robot_id="CIV-02", visitor_question="Quelle est la capitale ?", ai_response="La capitale politique est Yamoussoukro, et la capitale economique est Abidjan.")
    ]
    db.add_all(interactions)

    # 7. Audit Logs
    audit = AuditLog(
        user_id=admin.id,
        action="system_seed",
        description="Database seeded with Ivorian (CIV) cultural data",
        target_id="SYSTEM"
    )
    db.add(audit)

    db.commit()
    print("Seeding CIV complete! Credentials:")
    print("   - Admin: admin / admin_musia_civ")
    db.close()

if __name__ == "__main__":
    seed_db()

if __name__ == "__main__":
    seed_db()
