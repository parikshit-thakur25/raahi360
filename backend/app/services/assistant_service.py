"""Grounded AI Travel Assistant for Pan-India Travel Intelligence.

Retrieves actual destination records, weather telemetry, and Raahi Scores
to produce explainable recommendations with verified weather feeds.
"""

from datetime import datetime
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.destination import Destination
from app.services.destination_service import DestinationService
from app.services.weather_service import WeatherService
from app.services.score_service import RaahiScoreService
from app.services.comparison_service import ComparisonService
from app.ml.models import HimalayanMLModels


class AIAssistantService:
    """Conversational assistant grounded in live telemetry and ML predictions."""

    SUGGESTED_QUERIES = [
        "Which destination across India has the best weather right now?",
        "Compare Goa and Alleppey for a relaxing winter vacation.",
        "Is this weekend a good time to visit Manali or Shimla?",
        "Recommend royal heritage destinations in Rajasthan for family travel.",
        "Compare Jaipur and Udaipur for a 4-day trip.",
    ]

    @classmethod
    async def process_query(
        cls,
        db: AsyncSession,
        query: str,
        profile: str = "general",
    ) -> dict[str, Any]:
        """Analyze user query and formulate grounded, data-backed answer."""
        q_lower = query.lower().strip()
        matched_destinations: list[Destination] = []

        all_destinations, _ = await DestinationService.get_destinations(db, limit=50)

        # 1. Identify destination mentions in query
        for dest in all_destinations:
            if dest.name.lower() in q_lower or dest.slug in q_lower:
                matched_destinations.append(dest)

        now_str = datetime.utcnow().strftime("%d %b %Y, %H:%M UTC")

        # Case A: Comparison Query (e.g. "Auli vs Gulmarg" or two destinations matched)
        if len(matched_destinations) >= 2 or "compare" in q_lower or " vs " in q_lower or " or " in q_lower:
            slugs = [d.slug for d in matched_destinations[:3]]
            if len(slugs) < 2 and "gulmarg" in q_lower:
                slugs.append("gulmarg")
            if len(slugs) < 2 and "auli" in q_lower:
                slugs.append("auli")
            if len(slugs) < 2 and "manali" in q_lower:
                slugs.append("manali")

            if len(slugs) >= 2:
                comp = await ComparisonService.compare_destinations(db, slugs, profile=profile)
                rec = comp.get("recommendation", {})
                dests = comp.get("destinations", [])

                summary_bullets = []
                for d in dests:
                    w = d["weather"]
                    s = d["raahi_score"]
                    summary_bullets.append(
                        f"• **{d['destination']['name']}** ({d['destination']['state']}, {d['destination']['elevation_meters']}m): "
                        f"Temp: {w['temperature_c']}°C, Condition: {w['weather_condition']}, "
                        f"Snow probability: {int(w['snow_probability_pct'])}%, Raahi Score: **{s['overall_score']}/100** ({s['category']})."
                    )

                text_response = (
                    f"### Destination Comparison Analysis\n\n"
                    f"Here is the verified condition comparison based on live telemetry as of **{now_str}**:\n\n"
                    + "\n".join(summary_bullets)
                    + f"\n\n**Recommendation:**\n"
                    f"{rec.get('summary', 'Both destinations offer distinctive advantages.')}\n\n"
                    f"**Key Factors:**\n"
                    + "\n".join([f"- {r}" for r in rec.get("reasons", [])])
                    + "\n\n*Transparency note: These metrics are derived from live Open-Meteo telemetry and topographical models. Always check local transit passes.*"
                )

                return {
                    "query": query,
                    "response": text_response,
                    "matched_destinations": [d["destination"] for d in dests],
                    "telemetry_citations": [
                        {"name": d["destination"]["name"], "score": d["raahi_score"]["overall_score"], "temp": d["weather"]["temperature_c"]}
                        for d in dests
                    ],
                    "timestamp": now_str,
                }

        # Case B: Specific Destination Inquiry (e.g., "Is this weekend good for Manali?")
        if len(matched_destinations) == 1:
            dest = matched_destinations[0]
            weather, forecast, aq = await WeatherService.get_destination_weather(db, dest)
            score = RaahiScoreService.compute_score(
                destination=dest,
                weather=weather,
                air_quality=aq,
                profile=profile,
            )

            # ML prediction
            curr_month = datetime.utcnow().month
            ml_intel = HimalayanMLModels.predict_suitability_and_fog(
                elevation_m=dest.elevation_meters or 2000,
                temp_c=weather.temperature_c,
                humidity_pct=weather.humidity_pct,
                wind_speed_kmh=weather.wind_speed_kmh,
                rain_prob=weather.rain_probability_pct,
                snow_prob=weather.snow_probability_pct,
                aqi=aq.aqi,
                month=curr_month,
            )

            suitability_text = (
                f"### Intelligence Report for {dest.name}, {dest.state}\n\n"
                f"**Overall Raahi Score:** `{score.overall_score}/100` — **{score.category}** (Evaluated under *{profile.title()}* profile)\n\n"
                f"**Live Atmospheric Telemetry ({now_str}):**\n"
                f"- **Current Temperature:** {weather.temperature_c}°C (Feels like {weather.feels_like_c}°C)\n"
                f"- **Condition:** {weather.weather_condition} ({weather.weather_icon})\n"
                f"- **Visibility & Fog:** {weather.fog_condition} ({int(weather.visibility_m)} meters visibility)\n"
                f"- **Precipitation Outlook:** Rain: {int(weather.rain_probability_pct)}%, Snow: {int(weather.snow_probability_pct)}%\n"
                f"- **Air Quality:** AQI {aq.aqi} ({aq.category}) with PM2.5 at {aq.pm25} µg/m³\n\n"
                f"**Machine Learning Insights:**\n"
                f"- Predicted Classification: **{ml_intel['ml_suitability_category']}** (Confidence: {int(ml_intel['ml_confidence_score']*100)}%)\n"
                f"- Fog Assessment: **{ml_intel['ml_fog_risk_assessment']}**\n\n"
                f"**Why this score?**\n"
                + "\n".join([f"- {r}" for r in score.key_reasons])
                + f"\n\n**Seasonal Overview:** {dest.short_description}\n"
                f"*Best months:* {', '.join(dest.seasonal_info.get('best_months', [])) if dest.seasonal_info else 'N/A'}."
            )

            return {
                "query": query,
                "response": suitability_text,
                "matched_destinations": [{
                    "name": dest.name,
                    "slug": dest.slug,
                    "state": dest.state,
                    "elevation_meters": dest.elevation_meters,
                    "photo": dest.photos[0] if dest.photos else None,
                }],
                "telemetry_citations": [{
                    "destination": dest.name,
                    "score": score.overall_score,
                    "temp": weather.temperature_c,
                    "source": weather.source,
                }],
                "timestamp": now_str,
            }

        # Case C: Recommendation / General Search (e.g., "suggest destinations with snowfall")
        filter_tag = None
        if "snow" in q_lower or "ski" in q_lower:
            filter_tag = "snow"
        elif "beach" in q_lower or "coast" in q_lower:
            filter_tag = "beach"
        elif "heritage" in q_lower or "palace" in q_lower or "fort" in q_lower:
            filter_tag = "heritage"
        elif "lake" in q_lower or "backwater" in q_lower:
            filter_tag = "lake"
        elif "temple" in q_lower or "spiritual" in q_lower or "ghat" in q_lower:
            filter_tag = "spiritual"
        elif "family" in q_lower:
            filter_tag = "family"
        elif "adventure" in q_lower or "trek" in q_lower:
            filter_tag = "adventure"
        elif "peaceful" in q_lower or "offbeat" in q_lower:
            filter_tag = "offbeat"

        candidates = [
            d for d in all_destinations
            if not filter_tag or (d.tags and filter_tag in [t.lower() for t in d.tags])
        ]
        if not candidates:
            candidates = all_destinations[:5]

        # Score top 4 candidates
        scored_candidates = []
        for cand in candidates[:5]:
            w, _, a = await WeatherService.get_destination_weather(db, cand)
            sc = RaahiScoreService.compute_score(cand, w, a, profile="snow_seeker" if filter_tag == "snow" else profile)
            scored_candidates.append((cand, w, sc))

        scored_candidates.sort(key=lambda x: x[2].overall_score, reverse=True)

        rec_lines = []
        for c, w, s in scored_candidates[:4]:
            rec_lines.append(
                f"1. **{c.name}** ({c.state}, {c.elevation_meters}m) — **Raahi Score: {s.overall_score}/100**\n"
                f"   - Temp: {w.temperature_c}°C | {w.weather_condition} | Snow chance: {int(w.snow_probability_pct)}%\n"
                f"   - {c.short_description}"
            )

        resp_text = (
            f"### Top Recommended Destinations in India\n\n"
            f"Based on your query and current telemetry as of **{now_str}**:\n\n"
            + "\n\n".join(rec_lines)
            + f"\n\n*Recommendation Tip: For real-time updates and hourly visibility charts, click into any destination card.*"
        )

        return {
            "query": query,
            "response": resp_text,
            "matched_destinations": [{
                "name": c.name,
                "slug": c.slug,
                "state": c.state,
                "elevation_meters": c.elevation_meters,
                "photo": c.photos[0] if c.photos else None,
            } for c, _, _ in scored_candidates[:4]],
            "telemetry_citations": [{
                "destination": c.name,
                "score": s.overall_score,
                "temp": w.temperature_c,
            } for c, w, s in scored_candidates[:4]],
            "timestamp": now_str,
        }
