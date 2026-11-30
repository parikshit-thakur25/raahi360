"""Schemas package."""

from app.schemas.destination import (
    DestinationBase,
    DestinationFilters,
    DestinationListResponse,
    DestinationResponse,
)

__all__ = [
    "DestinationBase",
    "DestinationResponse",
    "DestinationListResponse",
    "DestinationFilters",
]
