import { useState, useEffect, useCallback } from 'react';
import { destinationApi } from '../services/destinationApi';
import type { Destination, DestinationFilters } from '../types/destination';

export function useDestinations(filters?: DestinationFilters) {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await destinationApi.getDestinations(filters);
      setDestinations(data.destinations);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch destinations');
    } finally {
      setLoading(false);
    }
  }, [filters?.state, filters?.tags, filters?.search, filters?.limit, filters?.offset]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  return { destinations, total, loading, error, refetch: fetchDestinations };
}

export function useDestination(slug: string | undefined) {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    destinationApi
      .getDestinationBySlug(slug)
      .then(data => setDestination(data))
      .catch(err => setError(err.message || 'Failed to fetch destination'))
      .finally(() => setLoading(false));
  }, [slug]);

  return { destination, loading, error };
}

export function useStates() {
  const [states, setStates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    destinationApi
      .getStates()
      .then(data => setStates(data))
      .catch(err => console.error('Failed to load states:', err))
      .finally(() => setLoading(false));
  }, []);

  return { states, loading };
}

export function useTags() {
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    destinationApi
      .getTags()
      .then(data => setTags(data))
      .catch(err => console.error('Failed to load tags:', err))
      .finally(() => setLoading(false));
  }, []);

  return { tags, loading };
}
