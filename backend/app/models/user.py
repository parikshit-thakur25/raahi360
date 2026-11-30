"""User-related models — placeholder stubs for future phases.

These models will handle user accounts, saved/bookmarked destinations,
planned trips, and custom weather/travel alerts.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    """Application user account.

    TODO (Phase 4): Add email, hashed_password, full_name, avatar_url,
    is_active, is_verified, preferences (JSON), last_login fields.
    """

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class SavedDestination(Base):
    """User's bookmarked / saved destinations.

    TODO (Phase 4): Add notes, priority, saved_at fields.
    """

    __tablename__ = "saved_destinations"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id"), nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class PlannedTrip(Base):
    """User's planned trips to destinations.

    TODO (Phase 4): Add title, start_date, end_date, notes,
    companions_count, budget, status fields.
    """

    __tablename__ = "planned_trips"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id"), nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )


class UserAlert(Base):
    """Custom weather/travel alerts set by a user for a destination.

    TODO (Phase 4): Add alert_type, condition_json, is_active,
    notification_method, last_triggered fields.
    """

    __tablename__ = "user_alerts"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    destination_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("destinations.id"), nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime, onupdate=func.now(), nullable=True
    )
