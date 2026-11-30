"""Pydantic schemas for Destination endpoints."""

from datetime import datetime
from uuid import UUID
from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class DestinationBase(BaseModel):
    """Base schema for destination data."""

    name: str = Field(..., max_length=200, description="Full name of destination")
    state: str = Field(..., max_length=100, description="State (e.g. Uttarakhand, Himachal Pradesh, Jammu & Kashmir)")
    region: str | None = Field(None, max_length=100, description="Sub-region (e.g. Garhwal, Kullu Valley)")
    latitude: float = Field(..., ge=-90, le=90, description="Latitude coordinate")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude coordinate")
    elevation_meters: int | None = Field(None, description="Elevation in meters above sea level")
    description: str | None = Field(None, description="Detailed destination description")
    short_description: str | None = Field(None, max_length=500, description="Concise one-to-two line summary")
    tags: list[str] | None = Field(default_factory=list, description="Categorization tags")


class DestinationResponse(DestinationBase):
    """Destination response schema."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    photos: list[str] | None = None
    seasonal_info: dict[str, Any] | None = None
    is_active: bool = True
    created_at: datetime | None = None
    updated_at: datetime | None = None


class DestinationListResponse(BaseModel):
    """Paginated or filtered list of destinations."""

    destinations: list[DestinationResponse]
    count: int
    total: int


class DestinationFilters(BaseModel):
    """Query filters for destination discovery."""

    state: str | None = None
    tags: list[str] | None = None
    search: str | None = None
