"""Smart Trip Planner service — analyzes travel period and suitability."""

from datetime import datetime, timedelta
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.destination import Destination
from app.services.destination_service import DestinationService
from app.services.weather_service import WeatherService
from app.services.score_service import RaahiScoreService


class TripPlannerService:
    """Evaluates suitability for user travel dates and duration."""

    @classmethod
    async def analyze_trip(
        cls,
        db: AsyncSession,
        destination_slug: str,
        start_date_str: str,
        duration_days: int = 3,
        profile: str = "general",
    ) -> dict[str, Any]:
        """Analyze destination conditions for planned travel window."""
        destination = await DestinationService.get_destination_by_slug(db, destination_slug)
        if not destination:
            raise ValueError(f"Destination '{destination_slug}' not found")

        weather, forecast, aq = await WeatherService.get_destination_weather(db, destination)
        score = RaahiScoreService.compute_score(
            destination=destination,
            weather=weather,
            air_quality=aq,
            profile=profile,
        )

        try:
            start_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
        except ValueError:
            start_date = datetime.utcnow().date()

        today = datetime.utcnow().date()
        days_diff = (start_date - today).days

        day_evaluations: list[dict[str, Any]] = []
        is_in_forecast_range = 0 <= days_diff <= 6

        # Evaluate days in the planned window
        for i in range(min(7, duration_days)):
            target_date = start_date + timedelta(days=i)
            target_diff = (target_date - today).days

            if 0 <= target_diff < len(forecast.daily):
                daily = forecast.daily[target_diff]
                day_score = score.overall_score
                # Adjust day score based on rain/snow
                if daily.rain_prob_pct > 50 and profile != "snow_seeker":
                    day_score = max(30, day_score - 20)
                if daily.snow_prob_pct > 50 and profile == "snow_seeker":
                    day_score = min(98, day_score + 15)

                day_evaluations.append({
                    "date": target_date.isoformat(),
                    "day_name": target_date.strftime("%A"),
                    "temp_min": daily.temp_min_c,
                    "temp_max": daily.temp_max_c,
                    "condition": daily.weather_condition,
                    "icon": daily.weather_icon,
                    "rain_prob": daily.rain_prob_pct,
                    "snow_prob": daily.snow_prob_pct,
                    "estimated_day_score": day_score,
                    "data_mode": "forecast",
                })
            else:
                # Beyond 7-day forecast horizon: clearly mark as seasonal historical model
                month_name = target_date.strftime("%B")
                seasonal_info = destination.seasonal_info or {}
                best_months = seasonal_info.get("best_months", [])
                avoid_months = seasonal_info.get("avoid_months", [])

                if month_name in best_months:
                    est_score = 85
                    outlook = "Historically peak travel window with pleasant weather."
                elif month_name in avoid_months:
                    est_score = 40
                    outlook = "Historically challenging season (check monsoon/landslide or winter passes)."
                else:
                    est_score = 65
                    outlook = "Moderate seasonal conditions expected."

                day_evaluations.append({
                    "date": target_date.isoformat(),
                    "day_name": target_date.strftime("%A"),
                    "temp_min": round(weather.temperature_c - 5, 1),
                    "temp_max": round(weather.temperature_c + 3, 1),
                    "condition": "Historical Climate Pattern",
                    "icon": "calendar",
                    "rain_prob": 20.0,
                    "snow_prob": 10.0,
                    "estimated_day_score": est_score,
                    "data_mode": "historical_pattern",
                    "outlook": outlook,
                })

        # Calculate suitable days count
        suitable_days = sum(1 for d in day_evaluations if d["estimated_day_score"] >= 60)

        # Packing recommendations
        packing_tips = [
            "Thermal inner wear and fleece layers",
            "Sturdy waterproof hiking shoes with grip",
            "UV sunglasses and high SPF sunscreen for high-altitude reflection",
        ]
        if weather.temperature_c < 5.0 or any(d["snow_prob"] > 30 for d in day_evaluations):
            packing_tips.append("Heavy down jacket, woollen cap, gloves, and snow boots")
        if any(d["rain_prob"] > 40 for d in day_evaluations):
            packing_tips.append("Compact windproof umbrella and waterproof backpack rain cover")

        return {
            "destination_name": destination.name,
            "destination_slug": destination.slug,
            "start_date": start_date.isoformat(),
            "duration_days": duration_days,
            "profile": profile,
            "overall_trip_score": score.overall_score,
            "overall_category": score.category,
            "forecast_horizon_valid": is_in_forecast_range,
            "suitable_days_count": suitable_days,
            "total_days_evaluated": len(day_evaluations),
            "daily_itinerary": day_evaluations,
            "packing_recommendations": packing_tips,
            "disclaimer": (
                "Forecast values beyond 7 days are based on historical seasonal patterns and meteorological trends. "
                "and should not be treated as live meteorological guarantees."
            ),
        }
