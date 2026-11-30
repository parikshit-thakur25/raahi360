"""Weather and travel intelligence models for Raahi360.

Stores real-time observations, multi-day forecasts, visibility/fog metrics,
air quality, travel advisories, and the signature Raahi Score.
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class WeatherObservation(Base):
    """Current atmospheric telemetry and weather observation."""

    __tablename__ = "weather_observations"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    temperature_c: Mapped[float] = mapped_column(Float, nullable=False)
    feels_like_c: Mapped[float] = mapped_column(Float, nullable=False)
    humidity_pct: Mapped[int] = mapped_column(Integer, nullable=False)
    wind_speed_kmh: Mapped[float] = mapped_column(Float, nullable=False)
    wind_direction_deg: Mapped[int | None] = mapped_column(Integer, nullable=True)
    pressure_hpa: Mapped[int | None] = mapped_column(Integer, nullable=True)
    visibility_m: Mapped[float] = mapped_column(Float, nullable=False, default=10000.0)
    fog_condition: Mapped[str] = mapped_column(String(50), default="Clear Visibility")
    weather_condition: Mapped[str] = mapped_column(String(100), nullable=False)
    weather_code: Mapped[int | None] = mapped_column(Integer, nullable=True)
    weather_icon: Mapped[str] = mapped_column(String(50), default="sun")
    rain_1h_mm: Mapped[float] = mapped_column(Float, default=0.0)
    snow_1h_mm: Mapped[float] = mapped_column(Float, default=0.0)
    rain_probability_pct: Mapped[float] = mapped_column(Float, default=0.0)
    snow_probability_pct: Mapped[float] = mapped_column(Float, default=0.0)
    sunrise: Mapped[str | None] = mapped_column(String(10), nullable=True)
    sunset: Mapped[str | None] = mapped_column(String(10), nullable=True)
    source: Mapped[str] = mapped_column(String(50), default="Open-Meteo")
    observed_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class WeatherForecast(Base):
    """Multi-day forecast data and hourly outlook for a destination."""

    __tablename__ = "weather_forecasts"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    forecast_days: Mapped[list | None] = mapped_column(JSON, nullable=True)
    hourly_24h: Mapped[list | None] = mapped_column(JSON, nullable=True)
    source: Mapped[str] = mapped_column(String(50), default="Open-Meteo")
    fetched_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class AirQuality(Base):
    """Air Quality metrics: AQI, PM2.5, PM10, gases."""

    __tablename__ = "air_quality"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    aqi: Mapped[int] = mapped_column(Integer, nullable=False, default=45)
    pm25: Mapped[float] = mapped_column(Float, default=12.0)
    pm10: Mapped[float] = mapped_column(Float, default=25.0)
    category: Mapped[str] = mapped_column(String(50), default="Good")
    source: Mapped[str] = mapped_column(String(50), default="Open-Meteo Air Quality")
    observed_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class HistoricalWeather(Base):
    """Historical weather aggregates and seasonal baseline for ML models."""

    __tablename__ = "historical_weather"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    month: Mapped[int] = mapped_column(Integer, nullable=False)
    avg_temp_c: Mapped[float] = mapped_column(Float, nullable=False)
    avg_temp_min_c: Mapped[float] = mapped_column(Float, nullable=False)
    avg_temp_max_c: Mapped[float] = mapped_column(Float, nullable=False)
    snow_probability_pct: Mapped[float] = mapped_column(Float, default=0.0)
    rain_probability_pct: Mapped[float] = mapped_column(Float, default=0.0)
    clear_sky_probability_pct: Mapped[float] = mapped_column(Float, default=70.0)
    source: Mapped[str] = mapped_column(String(50), default="ERA5 Reanalysis")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class TravelAdvisory(Base):
    """Travel advisories, warnings, and road connectivity statuses."""

    __tablename__ = "travel_advisories"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=True, index=True
    )
    advisory_type: Mapped[str] = mapped_column(String(50), default="Weather")
    severity: Mapped[str] = mapped_column(String(20), default="low")  # low, medium, high, severe
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    source: Mapped[str] = mapped_column(String(100), default="IMD / State Disaster Management")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    issued_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class RaahiScore(Base):
    """Raahi Score: 0-100 Destination Suitability rating with transparent breakdown."""

    __tablename__ = "raahi_scores"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    overall_score: Mapped[int] = mapped_column(Integer, nullable=False)  # 0 to 100
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    preference_profile: Mapped[str] = mapped_column(String(50), default="general")
    weather_score: Mapped[int] = mapped_column(Integer, default=75)
    visibility_score: Mapped[int] = mapped_column(Integer, default=80)
    precipitation_score: Mapped[int] = mapped_column(Integer, default=70)
    air_quality_score: Mapped[int] = mapped_column(Integer, default=85)
    advisory_score: Mapped[int] = mapped_column(Integer, default=90)
    factors: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    reasons: Mapped[list | None] = mapped_column(JSON, nullable=True)
    missing_data: Mapped[list | None] = mapped_column(JSON, nullable=True)
    calculated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )
