import { apiClient } from './api';

export interface FactorBreakdown {
  score: number;
  weight: number;
  label: string;
  description: string;
  status: 'positive' | 'neutral' | 'warning';
}

export interface AlgorithmBreakdownData {
  formula: string;
  factor_points: Record<string, number>;
  seasonal_penalty: number;
  calculated_raw_score: number;
  weights_percent: Record<string, number>;
  explanation: string;
}

export interface RaahiScoreData {
  destination_id: string;
  destination_name: string;
  destination_slug: string;
  overall_score: number;
  category: 'Highly Suitable' | 'Generally Suitable' | 'Mixed Conditions' | 'Unfavourable';
  preference_profile: string;
  factors: Record<string, FactorBreakdown>;
  key_reasons: string[];
  missing_data: string[];
  calculated_at: string;
  disclaimer: string;
  algorithm_breakdown?: AlgorithmBreakdownData;
}

export interface CurrentWeatherData {
  temperature_c: number;
  feels_like_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  wind_direction_deg?: number;
  pressure_hpa?: number;
  visibility_m: number;
  fog_condition: string;
  is_dense_fog_warning: boolean;
  weather_condition: string;
  weather_code?: number;
  weather_icon: string;
  rain_1h_mm: number;
  snow_1h_mm: number;
  rain_probability_pct: number;
  snow_probability_pct: number;
  sunrise?: string;
  sunset?: string;
  source: string;
  observed_at: string;
}

export interface AirQualityData {
  aqi: number;
  pm25: number;
  pm10: number;
  category: string;
  health_recommendation: string;
  source: string;
  observed_at: string;
}

export interface DailyForecastData {
  date: string;
  day_name: string;
  temp_min_c: number;
  temp_max_c: number;
  rain_prob_pct: number;
  snow_prob_pct: number;
  precipitation_sum_mm: number;
  weather_code: number;
  weather_condition: string;
  weather_icon: string;
  sunrise?: string;
  sunset?: string;
}

export interface HourlyForecastData {
  time: string;
  temperature_c: number;
  feels_like_c?: number;
  precipitation_prob_pct: number;
  snowfall_cm?: number;
  visibility_m: number;
  weather_code: number;
  weather_condition: string;
  weather_icon: string;
}

export interface ForecastData {
  daily: DailyForecastData[];
  hourly_24h: HourlyForecastData[];
  source: string;
  fetched_at: string;
}

export interface LiveRoadStatusData {
  status: string;
  grip_score: number;
  hazard_level: 'low' | 'moderate' | 'high' | 'severe';
  driving_speed_recommended: string;
  pass_connectivity: string;
  traction_condition: string;
  visibility_hazard: string;
  advisory_notes: string[];
}

export interface NetworkCoverageData {
  jio_status: string;
  airtel_status: string;
  bsnl_status: string;
  corridor_summary: string;
  offline_advisory?: string | null;
}

export interface SmartPackingItemData {
  category: string;
  item: string;
  reason: string;
  priority: 'Essential' | 'Recommended';
}

export interface DestinationIntelligence {
  destination: any;
  weather: CurrentWeatherData;
  air_quality: AirQualityData;
  forecast: ForecastData;
  raahi_score: RaahiScoreData;
  advisories: any[];
  live_road_status?: LiveRoadStatusData;
  network_coverage?: NetworkCoverageData;
  smart_packing_checklist?: SmartPackingItemData[];
}

export const intelligenceApi = {
  async getDestinationIntelligence(
    slug: string,
    profile: string = 'general',
    refresh: boolean = false
  ): Promise<DestinationIntelligence> {
    const res = await apiClient.get<DestinationIntelligence>(
      `/destinations/${slug}/intelligence?profile=${profile}${refresh ? '&refresh=true' : ''}`
    );
    return res.data;
  },

  async compareDestinations(
    slugs: string[],
    profile: string = 'general'
  ): Promise<any> {
    const res = await apiClient.get(
      `/compare?slugs=${slugs.join(',')}&profile=${profile}`
    );
    return res.data;
  },

  async planTrip(
    slug: string,
    startDate: string,
    duration: number = 3,
    profile: string = 'general'
  ): Promise<any> {
    const res = await apiClient.get(
      `/plan-trip?destination=${slug}&start_date=${startDate}&duration=${duration}&profile=${profile}`
    );
    return res.data;
  },

  async askAssistant(query: string, profile: string = 'general'): Promise<any> {
    const res = await apiClient.post('/assistant/query', { query, profile });
    return res.data;
  },

  async getAssistantSuggestions(): Promise<string[]> {
    const res = await apiClient.get<{ suggestions: string[] }>('/assistant/suggested-queries');
    return res.data.suggestions;
  },
};
