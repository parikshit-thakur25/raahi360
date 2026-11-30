import { apiClient } from './api';
import type { Destination, DestinationFilters, DestinationListResponse } from '../types/destination';

export const destinationApi = {
  /**
   * Retrieve filtered destinations list
   */
  async getDestinations(filters?: DestinationFilters): Promise<DestinationListResponse> {
    const params = new URLSearchParams();
    if (filters?.state) params.append('state', filters.state);
    if (filters?.tags) params.append('tags', filters.tags);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());

    const response = await apiClient.get<DestinationListResponse>(`/destinations/?${params.toString()}`);
    return response.data;
  },

  /**
   * Retrieve single destination by slug
   */
  async getDestinationBySlug(slug: string): Promise<Destination> {
    const response = await apiClient.get<Destination>(`/destinations/${slug}`);
    return response.data;
  },

  /**
   * Retrieve all distinct destination states
   */
  async getStates(): Promise<string[]> {
    const response = await apiClient.get<string[]>('/destinations/states');
    return response.data;
  },

  /**
   * Retrieve all distinct destination tags
   */
  async getTags(): Promise<string[]> {
    const response = await apiClient.get<string[]>('/destinations/tags');
    return response.data;
  },
};
