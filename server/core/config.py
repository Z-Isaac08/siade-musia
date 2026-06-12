import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

# Resolve the directory where .env lives (server/ directory)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_FILE = os.path.join(BASE_DIR, ".env")


class Settings(BaseSettings):
    PROJECT_NAME: str = "PGC Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Security (with development defaults)
    SECRET_KEY: str = (
        "dev-secret-key-change-in-production-min-64-chars-xxxxxxxxxxxxxxxxx"
    )
    JWT_SECRET: str = (
        "dev-jwt-secret-change-in-production-min-64-chars-xxxxxxxxxxxxxxxxxxx"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Cookie names
    REFRESH_COOKIE_NAME: str = "pgc_refresh_token"
    CSRF_COOKIE_NAME: str = "pgc_csrf_token"

    # Database (with development default)
    DATABASE_URL: str = "sqlite:///./pgc.db"

    # Environment settings
    model_config = SettingsConfigDict(
        env_file=ENV_FILE, env_file_encoding="utf-8", case_sensitive=True
    )


settings = Settings()
