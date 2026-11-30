"""Destination comparison service — compares up to 3 Himalayan destinations."""

from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.destination import Destination
from app.services.destination_service import DestinationService
from app.services.weather_service import WeatherService
from app.services.score_service import RaahiScoreService


class ComparisonService:
    """Compares up to 3 destinations across atmospheric metrics, forecasts, and Raahi Scores."""

    @classmethod
    async def compare_destinations(
        cls,
        db: AsyncSession,
        slugs: list[str],
        profile: str = "general",
    ) -> dict[str, Any]:
        """Fetch side-by-side comparison matrix for requested destinations."""
        if not slugs:
            return {"destinations": [], "recommendation": None}

        # Max 3 destinations
        target_slugs = slugs[:3]
        dest_items = []

        for slug in target_slugs:
            destination = await DestinationService.get_destination_by_slug(db, slug)
            if not destination:
                continue

            weather, forecast, aq = await WeatherService.get_destination_weather(db, destination)
            score = RaahiScoreService.compute_score(
                destination=destination,
                weather=weather,
                air_quality=aq,
                profile=profile,
            )

            dest_items.append({
                "destination": {
                    "id": destination.id,
                    "name": destination.name,
                    "slug": destination.slug,
                    "state": destination.state,
                    "region": destination.region,
                    "elevation_meters": destination.elevation_meters,
                    "photo": destination.photos[0] if destination.photos else None,
                    "seasonal_info": destination.seasonal_info,
                },
                "weather": weather.model_dump(),
                "air_quality": aq.model_dump(),
                "raahi_score": score.model_dump(),
                "forecast_summary": {
                    "next_3_days": [d.model_dump() for d in forecast.daily[:3]],
                },
            })

        # Calculate best recommendation
        recommendation = None
        if dest_items:
            # Sort by overall Raahi Score
            sorted_dest = sorted(
                dest_items,
                key=lambda x: x["raahi_score"]["overall_score"],
                reverse=True,
            )
            top = sorted_dest[0]
            recommendation = {
                "top_destination": top["destination"]["name"],
                "top_slug": top["destination"]["slug"],
                "score": top["raahi_score"]["overall_score"],
                "category": top["raahi_score"]["category"],
                "summary": (
                    f"{top['destination']['name']} currently has the most favourable conditions "
                    f"under your '{profile.replace('_', ' ').title()}' profile with a Raahi Score of "
                    f"{top['raahi_score']['overall_score']}/100 and {top['weather']['weather_condition'].lower()} skies."
                ),
                "reasons": top["raahi_score"]["key_reasons"][:3],
            }

        return {
            "profile": profile,
            "compared_count": len(dest_items),
            "destinations": dest_items,
            "recommendation": recommendation,
        }
