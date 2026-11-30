"""Models package — imports and re-exports all ORM models.

Import this package to ensure all models are registered with the
SQLAlchemy Base metadata before table creation or migration.
"""

from app.database import Base  # noqa: F401

# Destination
from app.models.destination import Destination  # noqa: F401

# Weather (Phase 2-3 stubs)
from app.models.weather import (  # noqa: F401
    AirQuality,
    HistoricalWeather,
    RaahiScore,
    TravelAdvisory,
    WeatherForecast,
    WeatherObservation,
)

# User (Phase 4 stubs)
from app.models.user import (  # noqa: F401
    PlannedTrip,
    SavedDestination,
    User,
    UserAlert,
)

__all__ = [
    "Base",
    "Destination",
    "WeatherObservation",
    "WeatherForecast",
    "AirQuality",
    "HistoricalWeather",
    "TravelAdvisory",
    "RaahiScore",
    "User",
    "SavedDestination",
    "PlannedTrip",
    "UserAlert",
]
