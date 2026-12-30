"""API routes for destination exploration and discovery."""

from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.schemas.destination import (
    DestinationListResponse,
    DestinationResponse,
)
from app.services.destination_service import DestinationService

router = APIRouter(prefix="/api/v1/destinations", tags=["Destinations"])


@router.get(
    "/states",
    response_model=list[str],
    summary="List available states",
    description="Retrieve list of unique states where destinations are catalogued.",
)
async def get_states(db: AsyncSession = Depends(get_db)) -> list[str]:
    """Retrieve distinct states."""
    return await DestinationService.get_states(db)


@router.get(
    "/tags",
    response_model=list[str],
    summary="List available destination tags",
    description="Retrieve all unique tags across all destinations.",
)
async def get_tags(db: AsyncSession = Depends(get_db)) -> list[str]:
    """Retrieve distinct tags."""
    return await DestinationService.get_all_tags(db)


@router.get(
    "",
    response_model=DestinationListResponse,
    summary="List and filter destinations",
    description="Query destinations with optional filtering by state, comma-separated tags, and search keywords.",
)
@router.get(
    "/",
    response_model=DestinationListResponse,
    include_in_schema=False,
)
async def list_destinations(
    state: str | None = Query(None, max_length=80, description="Filter by state name"),
    tags: str | None = Query(None, max_length=150, description="Comma-separated tags (e.g. snow,adventure)"),
    search: str | None = Query(None, max_length=120, description="Keyword search against name, region, description"),
    limit: int = Query(50, ge=1, le=100, description="Page limit"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    db: AsyncSession = Depends(get_db),
) -> DestinationListResponse:
    """Fetch destinations with filtering."""
    tag_list = [t.strip() for t in tags.split(",") if t.strip()] if tags else None
    items, total = await DestinationService.get_destinations(
        db,
        state=state,
        tags=tag_list,
        search=search,
        limit=limit,
        offset=offset,
    )
    return DestinationListResponse(
        destinations=[DestinationResponse.model_validate(d) for d in items],
        count=len(items),
        total=total,
    )


@router.get(
    "/{slug}",
    response_model=DestinationResponse,
    summary="Get destination by slug",
    description="Retrieve complete destination details by its slug identifier.",
)
async def get_destination_by_slug(
    slug: Annotated[str, Path(pattern=r"^[a-z0-9-]+$", max_length=100)],
    db: AsyncSession = Depends(get_db),
) -> DestinationResponse:
    """Fetch individual destination details."""
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Destination '{slug}' not found",
        )
    return DestinationResponse.model_validate(destination)
