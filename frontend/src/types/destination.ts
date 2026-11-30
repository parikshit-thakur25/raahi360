export interface SeasonalInfo {
  best_months?: string[];
  peak_season?: string[];
  avoid_months?: string[];
  summer?: string;
  monsoon?: string;
  winter?: string;
  spring?: string;
  autumn?: string;
  [key: string]: any;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  state: string;
  region: string | null;
  latitude: number;
  longitude: number;
  elevation_meters: number | null;
  description: string | null;
  short_description: string | null;
  photos: string[] | null;
  tags: string[] | null;
  seasonal_info: SeasonalInfo | null;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface DestinationListResponse {
  destinations: Destination[];
  count: number;
  total: number;
}

export interface DestinationFilters {
  state?: string;
  tags?: string;
  search?: string;
  limit?: number;
  offset?: number;
}
