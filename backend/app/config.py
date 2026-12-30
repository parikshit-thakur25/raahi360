"""Application configuration using pydantic-settings.

Loads settings from environment variables with .env file support.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    APP_NAME: str = "Raahi360"
    DEBUG: bool = False
    DATABASE_URL: str = "sqlite+aiosqlite:///./raahi360.db"
    CORS_ORIGINS: list[str] = [
        "https://raahi360.parikshit07.tech",
        "https://raahi360.onrender.com",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    OWM_API_KEY: str = ""

    # Future JWT config (must be provided via environment before enabling auth)
    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


settings = Settings()
