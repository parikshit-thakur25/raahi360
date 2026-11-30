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
    DEBUG: bool = True
    DATABASE_URL: str = "sqlite+aiosqlite:///./raahi360.db"
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    OWM_API_KEY: str = ""

    # Future JWT config
    JWT_SECRET_KEY: str = "default-secret-key"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


settings = Settings()
