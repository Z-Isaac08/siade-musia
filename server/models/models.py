from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from server.db.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="operator")  # admin, operator, viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    audit_logs = relationship("AuditLog", back_populates="user")

class Robot(Base):
    __tablename__ = "robots"

    id = Column(String, primary_key=True, index=True)  # UUID or Serial
    name = Column(String, unique=True, index=True, nullable=False)
    model = Column(String)
    status = Column(String, default="idle")  # idle, active, charging, maintenance
    battery_level = Column(Float, default=100.0)
    last_connection = Column(DateTime(timezone=True), onupdate=func.now())
    firmware_version = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    telemetry = relationship("Telemetry", back_populates="robot")
    alerts = relationship("Alert", back_populates="robot")
    interactions = relationship("Interaction", back_populates="robot")

class Telemetry(Base):
    __tablename__ = "telemetry"

    id = Column(Integer, primary_key=True, index=True)
    robot_id = Column(String, ForeignKey("robots.id"), nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    # Position
    pos_x = Column(Float)
    pos_y = Column(Float)
    pos_z = Column(Float)

    # Vitals
    battery_level = Column(Float)
    cpu_usage = Column(Float)
    memory_usage = Column(Float)

    # Generic sensor data
    sensor_data = Column(JSON)

    robot = relationship("Robot", back_populates="telemetry")

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    robot_id = Column(String, ForeignKey("robots.id"), nullable=False)
    level = Column(String, index=True)  # INFO, WARNING, ERROR, CRITICAL
    category = Column(String, default="HEALTH", index=True) # HEALTH, SECURITY
    message = Column(String, nullable=False)
    source = Column(String)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    is_resolved = Column(Boolean, default=False)

    robot = relationship("Robot", back_populates="alerts")

class Artwork(Base):
    __tablename__ = "artworks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    artist = Column(String, index=True)
    description = Column(String)
    rfid_tag = Column(String, unique=True, index=True)
    
    # Coordinates on the blueprint
    pos_x = Column(Float)
    pos_y = Column(Float)

    # Relationships
    narrations = relationship("Narration", back_populates="artwork", cascade="all, delete-orphan")
    tours = relationship("TourArtwork", back_populates="artwork")

class Narration(Base):
    __tablename__ = "narrations"

    id = Column(Integer, primary_key=True, index=True)
    artwork_id = Column(Integer, ForeignKey("artworks.id"), nullable=False)
    version = Column(String, default="STANDARD")  # STANDARD, KIDS, EXPERT, FAST
    audio_url = Column(String)
    text_content = Column(String)

    artwork = relationship("Artwork", back_populates="narrations")

class Tour(Base):
    __tablename__ = "tours"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(String)
    estimated_duration = Column(Integer)  # in minutes

    # Relationships
    artworks = relationship("TourArtwork", back_populates="tour", cascade="all, delete-orphan")

class TourArtwork(Base):
    __tablename__ = "tour_artworks"

    id = Column(Integer, primary_key=True, index=True)
    tour_id = Column(Integer, ForeignKey("tours.id"), nullable=False)
    artwork_id = Column(Integer, ForeignKey("artworks.id"), nullable=False)
    order = Column(Integer, nullable=False)

    tour = relationship("Tour", back_populates="artworks")
    artwork = relationship("Artwork", back_populates="tours")

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    robot_id = Column(String, ForeignKey("robots.id"), nullable=False)
    artwork_id = Column(Integer, ForeignKey("artworks.id"), nullable=True)
    visitor_question = Column(String)
    ai_response = Column(String)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    robot = relationship("Robot", back_populates="interactions")
    artwork = relationship("Artwork")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)  # login, config_change, robot_command, etc.
    description = Column(String)
    target_id = Column(String)  # ID of the involved entity (Robot, etc.)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="audit_logs")

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String, unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_revoked = Column(Boolean, default=False)

    user = relationship("User")
