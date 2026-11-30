"""Raahi Score: Signature AI Destination Suitability Scoring Engine.

Computes a transparent 0-100 rating based on:
1. Weather suitability (temperature comfort against activity)
2. Visibility & Fog risk
3. Precipitation (Rain vs Snowfall based on user preference profile)
4. Air Quality (AQI / PM2.5)
5. Official travel advisories / accessibility

Supports user preference profiles:
- 'general' (balanced)
- 'snow_seeker' (snowfall rewarded, cold welcomed)
- 'clear_skies' (high weight on visibility & sunny days)
- 'family' (strict safety, comfort temperature, clean AQI)
- 'adventure' (higher tolerance for extreme weather, high priority on safety advisories)
"""

from typing import Any
from app.models.destination import Destination
from app.schemas.weather import (
    CurrentWeatherResponse,
    AirQualityResponse,
    RaahiScoreResponse,
    FactorBreakdown,
)


class RaahiScoreService:
    """Calculates transparent destination suitability scores."""

    PROFILE_WEIGHTS = {
        "general": {
            "weather": 0.30,
            "visibility": 0.15,
            "precipitation": 0.20,
            "air_quality": 0.15,
            "advisory": 0.20,
        },
        "snow_seeker": {
            "weather": 0.25,
            "visibility": 0.10,
            "precipitation": 0.35,  # heavily weighted on snowfall
            "air_quality": 0.10,
            "advisory": 0.20,
        },
        "clear_skies": {
            "weather": 0.25,
            "visibility": 0.30,  # high visibility importance
            "precipitation": 0.20,
            "air_quality": 0.10,
            "advisory": 0.15,
        },
        "family": {
            "weather": 0.30,
            "visibility": 0.15,
            "precipitation": 0.15,
            "air_quality": 0.20,  # clean air essential for kids & elderly
            "advisory": 0.20,
        },
        "adventure": {
            "weather": 0.25,
            "visibility": 0.15,
            "precipitation": 0.15,
            "air_quality": 0.10,
            "advisory": 0.35,  # safety on passes is paramount
        },
    }

    @classmethod
    def compute_score(
        cls,
        destination: Destination,
        weather: CurrentWeatherResponse,
        air_quality: AirQualityResponse,
        advisories: list[dict[str, Any]] | None = None,
        profile: str = "general",
    ) -> RaahiScoreResponse:
        """Compute the Raahi Score (0-100) with full factor breakdown."""
        if isinstance(advisories, str):
            profile = advisories
            advisories = None

        weights = cls.PROFILE_WEIGHTS.get(profile, cls.PROFILE_WEIGHTS["general"])
        reasons: list[str] = []
        factors: dict[str, FactorBreakdown] = {}

        # 1. Weather Factor (0-100)
        temp = weather.temperature_c
        if profile == "snow_seeker":
            # Colder is better for snow preservation
            if -8.0 <= temp <= 2.0:
                weather_sub = 95
                reasons.append("Optimal freezing temperatures for natural snow preservation.")
            elif 2.0 < temp <= 10.0:
                weather_sub = 75
                reasons.append("Mild mountain chill; snow may soften during afternoon sun.")
            else:
                weather_sub = 55
                reasons.append(f"Temperature of {temp}°C is warmer than ideal for winter snow seekers.")
        else:
            # Ideal mountain comfort 12°C - 24°C
            if 14.0 <= temp <= 24.0:
                weather_sub = 95
                reasons.append(f"Ideal sightseeing weather with comfortable {temp}°C temperature.")
            elif 7.0 <= temp < 14.0 or 24.0 < temp <= 28.0:
                weather_sub = 80
                reasons.append(f"Brisk conditions at {temp}°C; light woollens recommended.")
            elif 0.0 <= temp < 7.0:
                weather_sub = 65
                reasons.append(f"Cold mountain climate ({temp}°C); heavy winter layer required.")
            else:
                weather_sub = 45
                reasons.append(f"Extreme mountain temperature ({temp}°C).")

        factors["weather"] = FactorBreakdown(
            score=weather_sub,
            weight=weights["weather"],
            label="Temperature & Comfort",
            description=f"{temp}°C ({weather.weather_condition})",
            status="positive" if weather_sub >= 80 else ("neutral" if weather_sub >= 60 else "warning"),
        )

        # 2. Visibility Factor (0-100)
        vis_m = weather.visibility_m
        if weather.is_dense_fog_warning or vis_m < 800:
            vis_sub = 30
            reasons.append("Dense fog warning active; mountain driving and panoramic sightseeing severely restricted.")
        elif vis_m < 2500:
            vis_sub = 60
            reasons.append("Moderate haze/mist affecting distant peak visibility.")
        elif vis_m < 7000:
            vis_sub = 85
            reasons.append("Good visibility for road transit and sightseeing.")
        else:
            vis_sub = 98
            reasons.append("Crystal clear atmospheric visibility; excellent photography and sightseeing conditions.")

        factors["visibility"] = FactorBreakdown(
            score=vis_sub,
            weight=weights["visibility"],
            label="Visibility & Fog",
            description=f"{weather.fog_condition} ({int(vis_m)}m)",
            status="positive" if vis_sub >= 80 else ("neutral" if vis_sub >= 60 else "warning"),
        )

        # 3. Precipitation & Snow Factor (0-100)
        rain_prob = weather.rain_probability_pct
        snow_prob = weather.snow_probability_pct

        if profile == "snow_seeker":
            if snow_prob >= 60 or weather.snow_1h_mm > 0:
                precip_sub = 98
                reasons.append(f"High snowfall probability ({int(snow_prob)}%); peak conditions for snow activities.")
            elif snow_prob >= 30:
                precip_sub = 80
                reasons.append(f"Moderate chance of fresh snowfall ({int(snow_prob)}%).")
            elif rain_prob > 50:
                precip_sub = 45
                reasons.append("Rain predicted instead of snow, which may melt existing snow cover.")
            else:
                precip_sub = 60
                reasons.append("Dry conditions; checking recent snowfall accumulations advised.")
        else:
            # For general travel, high rain/snow is a deterrent
            if rain_prob > 70 or weather.rain_1h_mm > 5.0:
                precip_sub = 35
                reasons.append(f"High rain probability ({int(rain_prob)}%); carry waterproof gear and expect delays.")
            elif rain_prob > 35:
                precip_sub = 65
                reasons.append(f"Scattered mountain showers possible ({int(rain_prob)}%).")
            elif snow_prob > 50:
                precip_sub = 60
                reasons.append("Snowfall expected; mountain roads may require anti-skid chains.")
            else:
                precip_sub = 95
                reasons.append("Minimal precipitation risk; clear dry roads expected.")

        factors["precipitation"] = FactorBreakdown(
            score=precip_sub,
            weight=weights["precipitation"],
            label="Precipitation & Snow",
            description=f"Rain: {int(rain_prob)}%, Snow: {int(snow_prob)}%",
            status="positive" if precip_sub >= 80 else ("neutral" if precip_sub >= 60 else "warning"),
        )

        # 4. Air Quality Factor (0-100)
        aqi = air_quality.aqi
        if aqi <= 50:
            aq_sub = 98
            reasons.append("Pristine mountain air quality (AQI < 50).")
        elif aqi <= 100:
            aq_sub = 85
            reasons.append(f"Moderate air quality (AQI {aqi}); generally healthy.")
        elif aqi <= 150:
            aq_sub = 60
            reasons.append(f"Air quality sensitive (AQI {aqi}); sensitive travellers should take precautions.")
        else:
            aq_sub = 35
            reasons.append(f"Poor air quality warning (AQI {aqi}).")

        factors["air_quality"] = FactorBreakdown(
            score=aq_sub,
            weight=weights["air_quality"],
            label="Air Quality (AQI)",
            description=f"{air_quality.category} (AQI {aqi})",
            status="positive" if aq_sub >= 80 else ("neutral" if aq_sub >= 60 else "warning"),
        )

        # 5. Travel Advisories & Accessibility (0-100)
        active_advisories = [a for a in (advisories or []) if isinstance(a, dict)]
        if any(a.get("severity") in ("severe", "high") for a in active_advisories):
            adv_sub = 25
            reasons.append("Active weather or road warning issued by authorities for this destination.")
        elif any(a.get("severity") == "medium" for a in active_advisories):
            adv_sub = 65
            reasons.append("Moderate weather advisory in place; check highway status before departure.")
        else:
            adv_sub = 95
            reasons.append("No active official transit restrictions or severe weather alerts.")

        factors["advisory"] = FactorBreakdown(
            score=adv_sub,
            weight=weights["advisory"],
            label="Safety & Advisories",
            description="Normal road connectivity" if adv_sub > 80 else "Caution advised",
            status="positive" if adv_sub >= 80 else ("neutral" if adv_sub >= 60 else "warning"),
        )

        # Weighted calculation
        overall = int(
            weather_sub * weights["weather"]
            + vis_sub * weights["visibility"]
            + precip_sub * weights["precipitation"]
            + aq_sub * weights["air_quality"]
            + adv_sub * weights["advisory"]
        )
        overall = max(0, min(100, overall))

        # Category interpretation
        if overall >= 80:
            cat = "Highly Suitable"
        elif overall >= 60:
            cat = "Generally Suitable"
        elif overall >= 40:
            cat = "Mixed Conditions"
        else:
            cat = "Unfavourable"

        return RaahiScoreResponse(
            destination_id=destination.id,
            destination_name=destination.name,
            destination_slug=destination.slug,
            overall_score=overall,
            category=cat,
            preference_profile=profile,
            factors=factors,
            key_reasons=reasons[:4],
            missing_data=[],
            calculated_at=weather.observed_at,
        )
