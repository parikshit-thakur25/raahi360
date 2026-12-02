"""Open-Meteo Integration Client.

Queries global high-resolution forecasts, visibility, snow probability,
and air quality without requiring an API key.
"""

from datetime import datetime
from typing import Any
import httpx

# WMO Weather interpretation codes (WW) mapping
WMO_WEATHER_MAP = {
    0: ("Clear sky", "sun"),
    1: ("Mainly clear", "sun"),
    2: ("Partly cloudy", "cloud-sun"),
    3: ("Overcast", "cloud"),
    45: ("Foggy", "cloud-fog"),
    48: ("Depositing rime fog", "cloud-fog"),
    51: ("Light drizzle", "cloud-drizzle"),
    53: ("Moderate drizzle", "cloud-drizzle"),
    55: ("Dense drizzle", "cloud-drizzle"),
    61: ("Slight rain", "cloud-rain"),
    63: ("Moderate rain", "cloud-rain"),
    65: ("Heavy rain", "cloud-rain"),
    71: ("Slight snow fall", "snowflake"),
    73: ("Moderate snow fall", "snowflake"),
    75: ("Heavy snow fall", "snowflake"),
    77: ("Snow grains", "snowflake"),
    80: ("Slight rain showers", "cloud-rain"),
    81: ("Moderate rain showers", "cloud-rain"),
    82: ("Violent rain showers", "cloud-rain"),
    85: ("Slight snow showers", "snowflake"),
    86: ("Heavy snow showers", "snowflake"),
    95: ("Thunderstorm", "cloud-lightning"),
    96: ("Thunderstorm with slight hail", "cloud-lightning"),
    99: ("Thunderstorm with heavy hail", "cloud-lightning"),
}


def get_weather_desc_and_icon(code: int) -> tuple[str, str]:
    return WMO_WEATHER_MAP.get(code, ("Partly cloudy", "cloud-sun"))


def get_fog_condition(visibility_m: float, code: int) -> tuple[str, bool]:
    """Classify fog severity and determine if dense fog warning is needed."""
    if visibility_m < 500 or code in (45, 48):
        return ("Dense Fog Warning", True)
    elif visibility_m < 1500:
        return ("Moderate Fog / Mist", False)
    elif visibility_m < 4000:
        return ("Haze / Light Mist", False)
    return ("Clear Visibility", False)


def calculate_aqi_category(pm25: float) -> tuple[int, str, str]:
    """Convert PM2.5 (ug/m3) to US AQI scale and category."""
    if pm25 <= 12.0:
        aqi = int((50 / 12.0) * pm25)
        return (aqi, "Good", "Air quality is satisfactory and poses little or no risk.")
    elif pm25 <= 35.4:
        aqi = int(51 + ((100 - 51) / (35.4 - 12.1)) * (pm25 - 12.1))
        return (aqi, "Moderate", "Acceptable air quality; sensitive individuals should consider limiting prolonged outdoor exertion.")
    elif pm25 <= 55.4:
        aqi = int(101 + ((150 - 101) / (55.4 - 35.5)) * (pm25 - 35.5))
        return (aqi, "Unhealthy for Sensitive Groups", "General public not likely affected; active children and adults with respiratory issues should reduce prolonged exertion.")
    elif pm25 <= 150.4:
        aqi = int(151 + ((200 - 151) / (150.4 - 55.5)) * (pm25 - 55.5))
        return (aqi, "Unhealthy", "Everyone may begin to experience health effects; sensitive groups should avoid outdoor exertion.")
    else:
        aqi = min(350, int(201 + ((300 - 201) / (250.4 - 150.5)) * (pm25 - 150.5)))
        return (aqi, "Very Unhealthy", "Health alert: everyone may experience more serious health effects.")


class OpenMeteoClient:
    """Async client for Open-Meteo Weather and Air Quality APIs."""

    BASE_WEATHER_URL = "https://api.open-meteo.com/v1/forecast"
    BASE_AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"

    @classmethod
    async def fetch_weather_and_forecast(
        cls, latitude: float, longitude: float, elevation_meters: int | None = None
    ) -> dict[str, Any] | None:
        """Fetch current conditions, 7-day forecast, hourly visibility, and snow data."""
        params: dict[str, Any] = {
            "latitude": latitude,
            "longitude": longitude,
            "current": [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "rain",
                "snowfall",
                "weather_code",
                "surface_pressure",
                "wind_speed_10m",
                "wind_direction_10m",
            ],
            "hourly": [
                "temperature_2m",
                "apparent_temperature",
                "precipitation_probability",
                "snowfall",
                "visibility",
                "weather_code",
            ],
            "daily": [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_sum",
                "precipitation_probability_max",
                "sunrise",
                "sunset",
            ],
            "timezone": "Asia/Kolkata",
            "forecast_days": 7,
        }
        if elevation_meters is not None:
            params["elevation"] = elevation_meters

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                response = await client.get(cls.BASE_WEATHER_URL, params=params)
                if response.status_code == 200:
                    return response.json()
        except Exception as e:
            print(f"Warning: Open-Meteo weather fetch failed: {e}")
        return None

    @classmethod
    async def fetch_air_quality(
        cls, latitude: float, longitude: float
    ) -> dict[str, Any] | None:
        """Fetch PM2.5, PM10, and European AQI."""
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": ["pm10", "pm2_5", "european_aqi"],
            "timezone": "Asia/Kolkata",
        }

        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                response = await client.get(cls.BASE_AIR_QUALITY_URL, params=params)
                if response.status_code == 200:
                    return response.json()
        except Exception as e:
            print(f"Warning: Open-Meteo air quality fetch failed: {e}")
        return None
