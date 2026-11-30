"""Pydantic schemas for Weather, Telemetry, and Raahi Scores."""

from datetime import datetime
from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class HourlyForecastItem(BaseModel):
    time: str
    temperature_c: float
    feels_like_c: float | None = None
    precipitation_prob_pct: float
    snowfall_cm: float | None = 0.0
    visibility_m: float
    weather_code: int
    weather_condition: str
    weather_icon: str


class DailyForecastItem(BaseModel):
    date: str
    day_name: str
    temp_min_c: float
    temp_max_c: float
    rain_prob_pct: float
    snow_prob_pct: float
    precipitation_sum_mm: float
    weather_code: int
    weather_condition: str
    weather_icon: str
    sunrise: str | None = None
    sunset: str | None = None


class CurrentWeatherResponse(BaseModel):
    temperature_c: float
    feels_like_c: float
    humidity_pct: int
    wind_speed_kmh: float
    wind_direction_deg: int | None = None
    pressure_hpa: int | None = None
    visibility_m: float
    fog_condition: str
    is_dense_fog_warning: bool = False
    weather_condition: str
    weather_code: int | None = None
    weather_icon: str
    rain_1h_mm: float = 0.0
    snow_1h_mm: float = 0.0
    rain_probability_pct: float = 0.0
    snow_probability_pct: float = 0.0
    sunrise: str | None = None
    sunset: str | None = None
    source: str
    observed_at: str


class AirQualityResponse(BaseModel):
    aqi: int
    pm25: float
    pm10: float
    category: str
    health_recommendation: str
    source: str
    observed_at: str


class ForecastResponse(BaseModel):
    daily: list[DailyForecastItem]
    hourly_24h: list[HourlyForecastItem]
    source: str
    fetched_at: str


class FactorBreakdown(BaseModel):
    score: int
    weight: float
    label: str
    description: str
    status: str  # positive, neutral, warning


class AlgorithmBreakdown(BaseModel):
    formula: str
    factor_points: dict[str, float]
    seasonal_penalty: int = 0
    calculated_raw_score: float
    weights_percent: dict[str, int]
    explanation: str


class RaahiScoreResponse(BaseModel):
    destination_id: str
    destination_name: str
    destination_slug: str
    overall_score: int
    category: str  # Highly Suitable, Generally Suitable, Mixed Conditions, Unfavourable
    preference_profile: str
    factors: dict[str, FactorBreakdown]
    key_reasons: list[str]
    missing_data: list[str] = Field(default_factory=list)
    calculated_at: str
    disclaimer: str = "Raahi Score is a travel suitability indicator, not a guarantee of safety or local transit conditions."
    algorithm_breakdown: AlgorithmBreakdown | None = None


class LiveRoadStatusResponse(BaseModel):
    status: str  # e.g. "Optimal / Dry Asphalt", "Caution: Black Ice Risk", "Wet & Slippery", "Severe Fog Hazard"
    grip_score: int  # 0-100
    hazard_level: str  # low, moderate, high, severe
    driving_speed_recommended: str  # e.g. "Normal Highway Speeds (70-90 km/h)"
    pass_connectivity: str  # e.g. "All-Weather Transit Open", "High Pass Caution", "Restricted / Convoy"
    traction_condition: str  # e.g. "Dry Asphalt", "Snow & Slush", "Wet Runoff", "Black Ice Frost"
    visibility_hazard: str  # e.g. "Clear (>5km)", "Moderate Mist (1-3km)", "Dense Fog (<800m)"
    advisory_notes: list[str] = Field(default_factory=list)


class NetworkCoverageInfo(BaseModel):
    jio_status: str
    airtel_status: str
    bsnl_status: str
    corridor_summary: str
    offline_advisory: str | None = None


class SmartPackingItem(BaseModel):
    category: str  # Clothing, Footwear, Medical, Tech & Cash, Gear, Skincare
    item: str
    reason: str
    priority: str  # Essential, Recommended


class DestinationIntelligenceResponse(BaseModel):
    destination: Any
    weather: CurrentWeatherResponse
    air_quality: AirQualityResponse
    forecast: ForecastResponse
    raahi_score: RaahiScoreResponse
    advisories: list[dict[str, Any]] = Field(default_factory=list)
    live_road_status: LiveRoadStatusResponse | None = None
    network_coverage: NetworkCoverageInfo | None = None
    smart_packing_checklist: list[SmartPackingItem] = Field(default_factory=list)
