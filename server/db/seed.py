import sys
import os

# 🛠️ Path Hack: Ensure the 'server' package is discoverable
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from server.db.database import SessionLocal, Base, engine
from server.models.models import User, Robot, Telemetry, Alert, AuditLog, RefreshToken
from server.core.security import get_password_hash

def seed_db():
    db: Session = SessionLocal()
    print("🧹 Cleaning database tables...")
    
    # 1. Truncate all tables in order of dependency
    try:
        db.query(RefreshToken).delete()
        db.query(AuditLog).delete()
        db.query(Alert).delete()
        db.query(Telemetry).delete()
        db.query(Robot).delete()
        db.query(User).delete()
        db.commit()
    except Exception as e:
        print(f"Error cleaning DB: {e}")
        db.rollback()
        return

    print("🚀 Seeding initial PGC data...")

    # 2. Create Administrative Accounts
    admin = User(
        username="admin",
        email="admin@pgc.com",
        full_name="PGC Administrator",
        hashed_password=get_password_hash("admin_pgc_2026"),
        role="admin"
    )
    operator = User(
        username="operator1",
        email="op1@pgc.com",
        full_name="Standard Operator",
        hashed_password=get_password_hash("op_pgc_2026"),
        role="operator"
    )
    db.add_all([admin, operator])
    db.commit()
    db.refresh(admin)

    # 3. Create Robot Fleet (Indoor X/Y coordinates)
    robots = [
        Robot(id="MS-ALPHA", name="Scout Alpha", model="Scout-V1", status="active", battery_level=85.0),
        Robot(id="MS-BRAVO", name="Guard Bravo", model="Guard-V2", status="active", battery_level=92.0),
        Robot(id="MS-CHARLIE", name="Repair Charlie", model="Repair-X", status="maintenance", battery_level=12.0),
        Robot(id="MS-DELTA", name="Protector Delta", model="Guard-V2", status="active", battery_level=78.0),
        Robot(id="MS-ECHO", name="Seeker Echo", model="Scout-V1", status="active", battery_level=65.0)
    ]
    db.add_all(robots)
    db.commit()

    # 4. Create Initial Telemetry (Position mapping 0-10 units)
    telemetry_data = [
        Telemetry(robot_id="MS-ALPHA", pos_x=2.0, pos_y=3.0, pos_z=0, battery_level=85, cpu_usage=12),
        Telemetry(robot_id="MS-BRAVO", pos_x=8.0, pos_y=2.5, pos_z=0, battery_level=92, cpu_usage=15),
        Telemetry(robot_id="MS-CHARLIE", pos_x=5.0, pos_y=9.0, pos_z=0, battery_level=12, cpu_usage=80),
        Telemetry(robot_id="MS-DELTA", pos_x=4.0, pos_y=1.5, pos_z=0, battery_level=78, cpu_usage=20),
        Telemetry(robot_id="MS-ECHO", pos_x=1.5, pos_y=7.5, pos_z=0, battery_level=65, cpu_usage=18)
    ]
    db.add_all(telemetry_data)

    # 5. Create Alerts (All severity levels)
    # SIADE-V1: Using 'level' field as per user preference
    # 5. Create Alerts (Categorized: HEALTH vs SECURITY)
    alerts = [
        # 🚨 [SECURITY] Critical Site Incidents
        Alert(robot_id="MS-DELTA", level="CRITICAL", category="SECURITY", message="Personnel non autorisé détecté - Secteur A1", source="Intrusion-Lidar", is_resolved=False),
        Alert(robot_id="MS-ALPHA", level="ERROR", category="SECURITY", message="Tentative de sabotage détectée sur le Rack A3", source="Tamper-Sensor", is_resolved=False),
        Alert(robot_id="MS-BRAVO", level="CRITICAL", category="SECURITY", message="Dépassement de seuil thermique du cœur de calcul B4", source="Env-Monitor", is_resolved=False),
        
        # 🤖 [HEALTH] Unit Maintenance
        Alert(robot_id="MS-CHARLIE", level="CRITICAL", category="HEALTH", message="Perte totale du contrôle de la roue motrice gauche", source="Motor-X", is_resolved=False),
        Alert(robot_id="MS-ALPHA", level="WARNING", category="HEALTH", message="Bruit anormal détecté dans le module ventilateur", source="Fan-Unit", is_resolved=False),
        Alert(robot_id="MS-ECHO", level="ERROR", category="HEALTH", message="Calibration Lidar instable - Reboot nécessaire", source="Navigation", is_resolved=False),
        
        # ℹ️ Resolved / Info
        Alert(robot_id="MS-BRAVO", level="INFO", category="HEALTH", message="Test de décharge de batterie (1h) terminé avec succès", source="Power", is_resolved=True),
        Alert(robot_id="MS-ALPHA", level="INFO", category="SECURITY", message="Fermeture du hublot d'inspection confirmée", source="Safe-Guard", is_resolved=True)
    ]
    db.add_all(alerts)

    # 6. Audit Logs
    audit = AuditLog(
        user_id=admin.id,
        action="system_seed",
        description="Database manually seeded with initial dev data",
        target_id="SYSTEM"
    )
    db.add(audit)

    db.commit()
    print("✅ Seeding complete! Credentials:")
    print("   - Admin: admin / admin_pgc_2026")
    print("   - Operator: operator1 / op_pgc_2026")
    db.close()

if __name__ == "__main__":
    seed_db()
