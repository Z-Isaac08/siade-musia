from fastapi import APIRouter, Depends, HTTPException, Response, Request, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
import secrets

from server.db.database import SessionLocal
from server.models.models import User, RefreshToken, AuditLog
from server.schemas.user import UserCreate, Token, User as UserSchema, UserLogin
from server.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
)
from server.core.config import settings
from server.api.v1.deps import get_current_user

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/register", response_model=UserSchema)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.username == user_in.username).first()
    if user:
        raise HTTPException(status_code=400, detail="Username already registered")

    # Create new user
    hashed_password = get_password_hash(user_in.password)
    db_user = User(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hashed_password,
        role=user_in.role,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # Create Audit Log
    db_log = AuditLog(
        user_id=db_user.id,
        action="register",
        description=f"New user registered: {db_user.username}",
        target_id=str(db_user.id),
    )
    db.add(db_log)
    db.commit()

    return db_user


@router.post("/login", response_model=Token)
def login(
    response: Response,
    request: Request,
    user_in: UserLogin,
    db: Session = Depends(get_db),
):
    # Check credentials
    user = db.query(User).filter(User.username == user_in.username).first()
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")

    # Verify password (user.hashed_password is Column[str], extract value)
    if not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect username or password")

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    # Single-Session Policy: Revoke all existing refresh tokens for this user
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id, RefreshToken.is_revoked == False
    ).update({"is_revoked": True})

    # Create Access Token
    access_token = create_access_token(subject=user.username)

    # Create Refresh Token
    refresh_token_str = create_refresh_token(subject=user.username)
    expires_at = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )

    db_refresh = RefreshToken(
        token=refresh_token_str, user_id=user.id, expires_at=expires_at
    )
    db.add(db_refresh)

    # Create Audit Log
    db_log = AuditLog(
        user_id=user.id,
        action="login",
        description="User logged in successfully",
        target_id=str(user.id),
    )
    db.add(db_log)
    db.commit()

    # Set HttpOnly Cookie for Refresh Token
    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=refresh_token_str,
        httponly=True,
        secure=True,  # Should be True in production
        samesite="strict",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path=f"{settings.API_V1_STR}/auth/refresh",  # Only send to refresh endpoint
    )

    # Set Anti-CSRF Cookie
    csrf_token = secrets.token_hex(32)
    response.set_cookie(
        key=settings.CSRF_COOKIE_NAME,
        value=csrf_token,
        httponly=False,  # Must be readable by JS to be sent in header
        samesite="strict",
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserSchema)
def read_user_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/refresh", response_model=Token)
def refresh_token(response: Response, request: Request, db: Session = Depends(get_db)):
    refresh_token = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token missing")

    # Verify token in DB
    db_token = (
        db.query(RefreshToken)
        .filter(
            RefreshToken.token == refresh_token,
            RefreshToken.is_revoked == False,
            RefreshToken.expires_at > datetime.now(timezone.utc),
        )
        .first()
    )

    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    user = db.query(User).filter(User.id == db_token.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Create new Access Token
    access_token = create_access_token(subject=user.username)

    # Optional: Rotate refresh token for maximum security
    # (Leaving simple for V1)

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
def logout(response: Response, request: Request, db: Session = Depends(get_db)):
    # Invalidate refresh token from cookie if present
    refresh_token = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    if refresh_token:
        db.query(RefreshToken).filter(RefreshToken.token == refresh_token).update(
            {"is_revoked": True}
        )
        db.commit()

    # Clear Cookies
    response.delete_cookie(
        settings.REFRESH_COOKIE_NAME, path=f"{settings.API_V1_STR}/auth/refresh"
    )
    response.delete_cookie(settings.CSRF_COOKIE_NAME)

    return {"message": "Successfully logged out"}
