"""API routes for Weather telemetry, Raahi Scores, Comparisons, and Trip Planning."""

from datetime import date
from typing import Annotated, Literal
from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.destination import Destination
from app.schemas.weather import (
    CurrentWeatherResponse,
    AirQualityResponse,
    ForecastResponse,
    RaahiScoreResponse,
    DestinationIntelligenceResponse,
)
from app.services.destination_service import DestinationService
from app.services.weather_service import WeatherService
from app.services.score_service import RaahiScoreService
from app.services.comparison_service import ComparisonService
from app.services.trip_service import TripPlannerService

router = APIRouter(prefix="/api/v1", tags=["Intelligence & Telemetry"])

ProfileType = Literal["general", "snow_seeker", "clear_skies", "family", "adventure"]
SlugParam = Annotated[str, Path(pattern=r"^[a-z0-9-]+$", max_length=100)]


@router.get(
    "/destinations/{slug}/intelligence",
    response_model=DestinationIntelligenceResponse,
    summary="Get complete destination telemetry and Raahi Score",
    description="Retrieve unified current weather, 7-day forecast, hourly visibility, air quality, and Raahi Score.",
)
async def get_destination_intelligence(
    slug: SlugParam,
    profile: ProfileType = Query("general", description="User preference profile (general, snow_seeker, clear_skies, family, adventure)"),
    refresh: bool = Query(False, description="Bypass 15-minute cache and fetch fresh live telemetry"),
    db: AsyncSession = Depends(get_db),
) -> DestinationIntelligenceResponse:
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Destination '{slug}' not found",
        )

    weather, forecast, aq = await WeatherService.get_destination_weather(db, destination, force_refresh=refresh)
    score = RaahiScoreService.compute_score(
        destination=destination,
        weather=weather,
        air_quality=aq,
        profile=profile,
    )
    road_status = RaahiScoreService.evaluate_live_road_status(destination, weather)
    network_coverage = RaahiScoreService.get_network_coverage(destination)
    smart_packing = RaahiScoreService.generate_smart_packing_checklist(destination, weather, aq)

    return DestinationIntelligenceResponse(
        destination={
            "id": destination.id,
            "name": destination.name,
            "slug": destination.slug,
            "state": destination.state,
            "region": destination.region,
            "latitude": destination.latitude,
            "longitude": destination.longitude,
            "elevation_meters": destination.elevation_meters,
            "description": destination.description,
            "short_description": destination.short_description,
            "photos": destination.photos,
            "tags": destination.tags,
            "seasonal_info": destination.seasonal_info,
        },
        weather=weather,
        air_quality=aq,
        forecast=forecast,
        raahi_score=score,
        advisories=[],
        live_road_status=road_status,
        network_coverage=network_coverage,
        smart_packing_checklist=smart_packing,
    )


@router.get(
    "/destinations/{slug}/weather",
    response_model=CurrentWeatherResponse,
    summary="Get current weather telemetry",
)
async def get_current_weather(
    slug: SlugParam,
    db: AsyncSession = Depends(get_db),
) -> CurrentWeatherResponse:
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(status_code=404, detail=f"Destination '{slug}' not found")
    weather, _, _ = await WeatherService.get_destination_weather(db, destination)
    return weather


@router.get(
    "/destinations/{slug}/forecast",
    response_model=ForecastResponse,
    summary="Get 7-day forecast and hourly visibility",
)
async def get_forecast(
    slug: SlugParam,
    db: AsyncSession = Depends(get_db),
) -> ForecastResponse:
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(status_code=404, detail=f"Destination '{slug}' not found")
    _, forecast, _ = await WeatherService.get_destination_weather(db, destination)
    return forecast


@router.get(
    "/destinations/{slug}/air-quality",
    response_model=AirQualityResponse,
    summary="Get air quality telemetry",
)
async def get_air_quality(
    slug: SlugParam,
    db: AsyncSession = Depends(get_db),
) -> AirQualityResponse:
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(status_code=404, detail=f"Destination '{slug}' not found")
    _, _, aq = await WeatherService.get_destination_weather(db, destination)
    return aq


@router.get(
    "/destinations/{slug}/score",
    response_model=RaahiScoreResponse,
    summary="Get Raahi Score suitability breakdown",
)
async def get_raahi_score(
    slug: SlugParam,
    profile: ProfileType = Query("general", description="general, snow_seeker, clear_skies, family, adventure"),
    db: AsyncSession = Depends(get_db),
) -> RaahiScoreResponse:
    destination = await DestinationService.get_destination_by_slug(db, slug)
    if not destination:
        raise HTTPException(status_code=404, detail=f"Destination '{slug}' not found")
    weather, _, aq = await WeatherService.get_destination_weather(db, destination)
    return RaahiScoreService.compute_score(
        destination=destination,
        weather=weather,
        air_quality=aq,
        profile=profile,
    )


@router.get(
    "/compare",
    summary="Compare up to 3 destinations side by side",
)
async def compare_destinations(
    slugs: str = Query(..., min_length=1, max_length=200, description="Comma-separated slugs, e.g. gulmarg,manali,auli"),
    profile: ProfileType = Query("general", description="general, snow_seeker, clear_skies, family, adventure"),
    db: AsyncSession = Depends(get_db),
):
    slug_list = [s.strip().lower() for s in slugs.split(",") if s.strip()][:3]
    return await ComparisonService.compare_destinations(db, slug_list, profile=profile)


@router.get(
    "/plan-trip",
    summary="Smart Trip Planner analysis for dates and duration",
)
async def plan_trip(
    destination: str = Query(..., pattern=r"^[a-z0-9-]+$", max_length=100, description="Destination slug"),
    start_date: date = Query(..., description="Start date YYYY-MM-DD"),
    duration: int = Query(3, ge=1, le=14, description="Trip duration in days"),
    profile: ProfileType = Query("general", description="general, snow_seeker, clear_skies, family, adventure"),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await TripPlannerService.analyze_trip(
            db=db,
            destination_slug=destination,
            start_date_str=start_date.isoformat(),
            duration_days=duration,
            profile=profile,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
