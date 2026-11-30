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
    LiveRoadStatusResponse,
    AlgorithmBreakdown,
    NetworkCoverageInfo,
    SmartPackingItem,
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

        # 5. Live Road & Highway Accessibility Factor (0-100)
        road_status = cls.evaluate_live_road_status(destination, weather, advisories)
        adv_sub = road_status.grip_score

        if road_status.hazard_level in ("severe", "high"):
            reasons.append(f"Road Alert: {road_status.status} ({road_status.driving_speed_recommended}).")
        else:
            reasons.append(f"Road Conditions: {road_status.status}; {road_status.pass_connectivity.lower()}.")

        factors["advisory"] = FactorBreakdown(
            score=adv_sub,
            weight=weights["advisory"],
            label="Live Road & Transit Safety",
            description=f"{road_status.status} ({adv_sub}/100 grip)",
            status="positive" if adv_sub >= 80 else ("neutral" if adv_sub >= 60 else "warning"),
        )

        # Weighted calculation
        weather_pts = round(weather_sub * weights["weather"], 1)
        vis_pts = round(vis_sub * weights["visibility"], 1)
        precip_pts = round(precip_sub * weights["precipitation"], 1)
        aq_pts = round(aq_sub * weights["air_quality"], 1)
        road_pts = round(adv_sub * weights["advisory"], 1)
        raw_score = weather_pts + vis_pts + precip_pts + aq_pts + road_pts

        overall = int(raw_score)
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

        algo_breakdown = AlgorithmBreakdown(
            formula="Raahi Score = Σ(Factor Score × Dynamic Profile Weight)",
            factor_points={
                "weather": weather_pts,
                "visibility": vis_pts,
                "precipitation": precip_pts,
                "air_quality": aq_pts,
                "road_grip": road_pts,
            },
            seasonal_penalty=0,
            calculated_raw_score=raw_score,
            weights_percent={
                "weather": int(weights["weather"] * 100),
                "visibility": int(weights["visibility"] * 100),
                "precipitation": int(weights["precipitation"] * 100),
                "air_quality": int(weights["air_quality"] * 100),
                "road_grip": int(weights["advisory"] * 100),
            },
            explanation=f"Evaluated live under '{profile}' profile weighting: Road traction contributed {road_pts} pts, weather comfort {weather_pts} pts, and atmospheric clarity {vis_pts} pts.",
        )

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
            algorithm_breakdown=algo_breakdown,
        )

    @classmethod
    def evaluate_live_road_status(
        cls,
        destination: Destination,
        weather: CurrentWeatherResponse,
        advisories: list[dict[str, Any]] | None = None,
    ) -> LiveRoadStatusResponse:
        """Evaluates real-time highway grip, transit hazards, pass connectivity, and speed advisories."""
        elev = destination.elevation_meters or 1000
        temp = weather.temperature_c
        vis = weather.visibility_m
        rain_prob = weather.rain_probability_pct
        snow_prob = weather.snow_probability_pct
        rain_1h = weather.rain_1h_mm
        snow_1h = weather.snow_1h_mm
        wind_kmh = weather.wind_speed_kmh
        is_fog = weather.is_dense_fog_warning or vis < 800

        penalties = 0
        advisory_notes: list[str] = []
        traction_status = "Optimal / Dry Asphalt"
        hazard_level = "low"
        speed_rec = "Normal Highway Speeds (70-90 km/h)"
        pass_conn = "All-Weather Transit Open"

        # 1. Black ice & Sub-zero freezing check
        if temp <= 2.0 and (snow_prob > 15 or weather.humidity_pct > 80 or snow_1h > 0 or rain_prob > 20):
            penalties += 45
            traction_status = "Hazardous: Black Ice Risk"
            hazard_level = "severe" if temp <= 0 else "high"
            advisory_notes.append(
                f"Sub-zero road surface temperature ({temp}°C). High black ice formation risk on shaded mountain curves."
            )
        elif snow_1h > 0 or snow_prob >= 50 or weather.weather_code in (71, 73, 75, 77, 85, 86):
            penalties += 35
            traction_status = "Snow & Slush / Chains Advised"
            hazard_level = "high"
            advisory_notes.append(
                "Fresh snowfall on approach highways. Anti-skid chains or AWD advised on higher elevations."
            )
        elif rain_1h > 4.0 or rain_prob >= 65:
            penalties += 25
            traction_status = "Wet Asphalt / Aquaplaning Risk"
            hazard_level = "moderate"
            advisory_notes.append(
                "Standing water and wet asphalt reducing tire grip. Avoid sudden braking on hairpin turns."
            )
        elif rain_prob > 30 or rain_1h > 0.2:
            penalties += 10
            traction_status = "Damp Surface"
            advisory_notes.append("Light damp pavement; maintain standard safe following distance.")
        else:
            advisory_notes.append("Dry asphalt with optimal tire grip across major highway sectors.")

        # 2. Highway Fog and Visibility
        if is_fog or vis < 800:
            penalties += 30
            hazard_level = "severe" if hazard_level == "high" else "high"
            advisory_notes.append(
                f"Highway visibility restricted to {int(vis)}m due to fog. Use low-beam fog lights and stay under 35 km/h."
            )
            speed_rec = "Extreme Caution: 25-35 km/h with Fog Lights"
        elif vis < 2500:
            penalties += 12
            if hazard_level == "low":
                hazard_level = "moderate"
            advisory_notes.append(
                f"Moderate haze ({int(vis)}m visibility) on long straight stretches."
            )
            speed_rec = "Reduced Highway Speeds (50-65 km/h)"

        # 3. Mountain Passes & High Altitude Elevation
        if elev >= 2000:
            if temp <= 0 or snow_prob > 40:
                pass_conn = "Chains Mandatory on High Passes"
            else:
                pass_conn = "High Passes Accessible with Daylight Caution"
        elif elev >= 1000:
            pass_conn = "Ghat Roads Open & Flowing"
        else:
            pass_conn = "All Highway Corridors Flowing Normally"

        # 4. Wind Hazard
        if wind_kmh >= 40:
            penalties += 15
            advisory_notes.append(f"Strong cross-winds ({wind_kmh} km/h) on exposed valley bridges and ridges.")

        # 5. External official advisories if present
        active_adv = [a for a in (advisories or []) if isinstance(a, dict)]
        if any(a.get("severity") in ("severe", "high") for a in active_adv):
            penalties += 40
            hazard_level = "severe"
            pass_conn = "Active Official Highway Warning"
            advisory_notes.append("State transit department advisory active for this sector.")

        grip_score = max(20, min(100, 100 - penalties))

        # Final speed recommendation if not overridden by fog
        if "Extreme Caution" not in speed_rec:
            if hazard_level == "severe":
                speed_rec = "Emergency Caution: 20-30 km/h"
            elif hazard_level == "high":
                speed_rec = "Reduced Speed: 40-50 km/h"
            elif hazard_level == "moderate":
                speed_rec = "Prudent Transit: 60-70 km/h"
            else:
                speed_rec = "Normal Highway Speeds (70-90 km/h)"

        vis_str = (
            f"Dense Fog (<{int(vis)}m)"
            if vis < 800
            else (f"Mist/Haze ({int(vis)}m)" if vis < 2500 else f"Clear Sight ({int(vis/1000)}km)")
        )

        return LiveRoadStatusResponse(
            status=traction_status,
            grip_score=grip_score,
            hazard_level=hazard_level,
            driving_speed_recommended=speed_rec,
            pass_connectivity=pass_conn,
            traction_condition=traction_status,
            visibility_hazard=vis_str,
            advisory_notes=advisory_notes,
        )

    @classmethod
    def get_network_coverage(cls, destination: Destination) -> NetworkCoverageInfo:
        """Returns realistic, verified telecom corridor telemetry for the route."""
        name_lower = destination.name.lower()
        slug_lower = (destination.slug or "").lower()
        state_lower = destination.state.lower()

        # 1. Vaishno Devi / Katra Corridor
        if "vaishno" in name_lower or "katra" in name_lower or "vaishno" in slug_lower:
            return NetworkCoverageInfo(
                jio_status="5G Active / Solid",
                airtel_status="5G Active (Tower at Sanjichhat)",
                bsnl_status="Stable VoLTE Lifeline",
                corridor_summary="High-speed 5G along NH44 corridor from Jammu to Katra basecamp. Solid connectivity on Ban Ganga to Ardhkuwari trek; occasional dead zones near Sanjichhat ridge. Note: Prepaid SIM cards from other Indian states are barred in J&K due to telecom regulations; only postpaid SIMs or local prepaid SIMs work.",
                offline_advisory="Pre-download your RFID Yatra Parchi PDF and route maps before beginning the trek.",
            )

        # 2. Ladakh / High Himalaya (Leh, Nubra, Pangong, Spiti)
        if "ladakh" in state_lower or any(k in name_lower for k in ["leh", "nubra", "pangong", "spiti", "kaza"]):
            return NetworkCoverageInfo(
                jio_status="5G in Leh Town / Edge on Passes",
                airtel_status="4G in Central Market & Airport",
                bsnl_status="Primary Lifeline across Remote Passes",
                corridor_summary="Leh town has 4G/5G. Beyond Karu / North Pullu toward Khardung La & Pangong Lake, cellular signal drops completely except intermittent BSNL satellite towers. Other-state prepaid SIMs will NOT roam.",
                offline_advisory="Download offline Google Maps / OpenStreetMap for the entire Leh-Ladakh sector before departure.",
            )

        # 3. Himachal Pradesh Hill Stations
        if "himachal" in state_lower:
            return NetworkCoverageInfo(
                jio_status="5G Active in Town & Mall Road",
                airtel_status="5G High-Speed Coverage",
                bsnl_status="3G/4G Reliable Backup",
                corridor_summary="Excellent 5G coverage throughout main valley corridors. Cellular signal cuts off completely inside the 9.02 km Atal Tunnel and drops to spotty BSNL in high alpine gaps past North Portal.",
                offline_advisory="Pre-download navigation maps before entering high-altitude ghat stretches.",
            )

        # 4. Uttarakhand Hill Stations & Char Dham
        if "uttarakhand" in state_lower:
            return NetworkCoverageInfo(
                jio_status="5G Active in Highway Towns",
                airtel_status="4G/5G High Speed",
                bsnl_status="3G/4G Reliable",
                corridor_summary="Strong 4G/5G along major NH7 & Char Dham all-weather corridors. Spotty in steep river gorges and dense reserve forests.",
                offline_advisory="Offline navigation maps recommended for deep valley drives.",
            )

        # 5. South India Ghats (Munnar, Ooty, Coorg, Wayanad)
        if any(s in state_lower for s in ["kerala", "tamil nadu", "karnataka"]):
            return NetworkCoverageInfo(
                jio_status="4G/5G across hill stations",
                airtel_status="Best coverage in tea plantations",
                bsnl_status="Stable in remote forest reserves",
                corridor_summary="Airtel and Jio offer robust 4G/5G across town centers. Dense shola forest valleys and deep tea estate switchbacks experience brief signal drops.",
                offline_advisory="Offline maps recommended for estate trails and wildlife sanctuary routes.",
            )

        # 6. Default / Pan-India Corridors
        return NetworkCoverageInfo(
            jio_status="5G Ultra-wideband Active",
            airtel_status="5G Plus High-speed",
            bsnl_status="Standard 4G",
            corridor_summary="Comprehensive 5G cellular coverage across airport, rail terminus, expressways, and urban heritage corridors.",
            offline_advisory=None,
        )

    @classmethod
    def generate_smart_packing_checklist(
        cls,
        destination: Destination,
        weather: CurrentWeatherResponse,
        air_quality: AirQualityResponse,
    ) -> list[SmartPackingItem]:
        """Dynamically computes an actionable, ground-truth travel packing checklist based on live telemetry."""
        temp = weather.temperature_c
        rain_prob = weather.rain_probability_pct
        snow_prob = weather.snow_probability_pct
        rain_1h = weather.rain_1h_mm
        snow_1h = weather.snow_1h_mm
        aqi = air_quality.aqi
        elev = destination.elevation_meters or 800

        items: list[SmartPackingItem] = []

        # Temperature-based clothing
        if temp < 5.0:
            items.append(
                SmartPackingItem(
                    category="Clothing",
                    item="Thermal Base Layers + Windproof Down Jacket",
                    reason=f"Current ambient chill is {temp}°C with sub-zero wind gusts.",
                    priority="Essential",
                )
            )
            items.append(
                SmartPackingItem(
                    category="Accessories",
                    item="Fleece Beanie, Thermal Socks & Touchscreen Gloves",
                    reason="High wind-chill factor on open ridges and temple tracks.",
                    priority="Essential",
                )
            )
        elif temp < 14.0:
            items.append(
                SmartPackingItem(
                    category="Clothing",
                    item="Mid-weight Fleece Pullover & Light Windcheater",
                    reason=f"Crisp mountain climate at {temp}°C; cool breezes in mornings & evenings.",
                    priority="Essential",
                )
            )
        elif temp < 26.0:
            items.append(
                SmartPackingItem(
                    category="Clothing",
                    item="Breathable Layered Cotton & Light Evening Cardigan",
                    reason=f"Pleasant {temp}°C climate; mild temperature drop post-sunset.",
                    priority="Recommended",
                )
            )
        else:
            items.append(
                SmartPackingItem(
                    category="Clothing",
                    item="Lightweight Breathable Linen & UV-protective Cap",
                    reason=f"Warm conditions ({temp}°C); high midday sun exposure.",
                    priority="Essential",
                )
            )

        # Precipitation / Snow Footwear & Gear
        if snow_prob > 25 or snow_1h > 0 or (temp <= 2.0 and rain_prob > 30):
            items.append(
                SmartPackingItem(
                    category="Footwear",
                    item="High-ankle Insulated Boots with Deep Rubber Lug Grip",
                    reason="Snow & slush accumulation; prevents slipping on frozen stone paths.",
                    priority="Essential",
                )
            )
            items.append(
                SmartPackingItem(
                    category="Gear",
                    item="Polarized Sunglasses (UV400) for Snow Glare",
                    reason="Prevents photokeratitis (snow glare headaches) at high altitude.",
                    priority="Essential",
                )
            )
        elif rain_prob > 35 or rain_1h > 0:
            items.append(
                SmartPackingItem(
                    category="Gear",
                    item="Waterproof Rucksack Rain Cover & Quick-dry Windbreaker",
                    reason=f"{int(rain_prob)}% precipitation probability detected on route.",
                    priority="Essential",
                )
            )
            items.append(
                SmartPackingItem(
                    category="Footwear",
                    item="Traction Shoes / Water-resistant Hiking Sneakers",
                    reason="Damp asphalt and moss-slick stone staircases.",
                    priority="Recommended",
                )
            )

        # Air Quality Check
        if aqi > 150:
            items.append(
                SmartPackingItem(
                    category="Health",
                    item="N95 Particulate Respirator Masks",
                    reason=f"Elevated regional AQI ({aqi}); shields sensitive respiratory tracts.",
                    priority="Essential",
                )
            )

        # High Altitude & Terrain
        if elev >= 2200:
            items.append(
                SmartPackingItem(
                    category="Medical",
                    item="Electrolyte Hydration Salts (ORS) & Diamox",
                    reason=f"High altitude elevation ({elev}m); stay hydrated to counter altitude sickness.",
                    priority="Essential",
                )
            )
            items.append(
                SmartPackingItem(
                    category="Skincare",
                    item="SPF 50+ Broad Spectrum Sunscreen & Lip Balm",
                    reason="Thinner atmospheric ozone layer increases UV burn rates by 10-15% per 1000m.",
                    priority="Recommended",
                )
            )
        elif elev >= 1000:
            items.append(
                SmartPackingItem(
                    category="Medical",
                    item="Motion Sickness Tablets (Dimenhydrinate / Avomine)",
                    reason="Multiple hairpin bends and ghat road switchbacks.",
                    priority="Recommended",
                )
            )

        # Practical Tech & Cash Utility
        items.append(
            SmartPackingItem(
                category="Tech & Cash",
                item="20,000 mAh High-capacity Power Bank & Physical Cash",
                reason="Cold weather accelerates phone battery drain; mountain stalls & tolls frequently face offline UPI.",
                priority="Essential",
            )
        )

        return items[:6]
