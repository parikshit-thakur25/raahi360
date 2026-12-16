import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Navigation, ArrowUpDown } from 'lucide-react';
import { DestinationSearch } from '../components/destinations/DestinationSearch';
import { DestinationFilters } from '../components/destinations/DestinationFilters';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { OriginSelector } from '../components/common/OriginSelector';
import { useDestinations, useStates, useTags } from '../hooks/useDestinations';
import { useUserLocation, calculateDistanceKm } from '../context/LocationContext';
import { useTheme } from '../context/ThemeContext';

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { origin } = useUserLocation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const stateParam = searchParams.get('state') || '';
  const tagParam = searchParams.get('tag') || '';
  const searchParam = searchParams.get('search') || '';

  const [searchTerm, setSearchTerm] = useState(searchParam);
  const [sortBy, setSortBy] = useState<'default' | 'distance' | 'elevation' | 'name'>('default');

  const { states } = useStates();
  const { tags } = useTags();

  // Active query parameters
  const activeFilters = useMemo(() => {
    return {
      state: stateParam || undefined,
      tags: tagParam || undefined,
      search: searchTerm.trim() || undefined,
    };
  }, [stateParam, tagParam, searchTerm]);

  const { destinations, total, loading, error } = useDestinations(activeFilters);

  // Sorted destinations
  const sortedDestinations = useMemo(() => {
    if (!destinations) return [];
    const list = [...destinations];
    if (sortBy === 'distance') {
      return list.sort((a, b) => {
        const distA = calculateDistanceKm(origin.latitude, origin.longitude, a.latitude, a.longitude);
        const distB = calculateDistanceKm(origin.latitude, origin.longitude, b.latitude, b.longitude);
        return distA - distB;
      });
    }
    if (sortBy === 'elevation') {
      return list.sort((a, b) => (b.elevation_meters || 0) - (a.elevation_meters || 0));
    }
    if (sortBy === 'name') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [destinations, sortBy, origin]);

  const handleStateChange = (state: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (state) {
      nextParams.set('state', state);
    } else {
      nextParams.delete('state');
    }
    setSearchParams(nextParams);
  };

  const handleTagChange = (tag: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (tag) {
      nextParams.set('tag', tag);
    } else {
      nextParams.delete('tag');
    }
    setSearchParams(nextParams);
  };

  const handleReset = () => {
    setSearchTerm('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-semibold border ${
          isDark ? 'bg-zinc-900 text-teal-400 border-zinc-800' : 'bg-white text-teal-700 border-zinc-200'
        }`}>
          <Compass className="w-3.5 h-3.5" />
          Destination Discovery
        </div>
        <h1 className={`text-3xl sm:text-4xl font-bold tracking-tight ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
          Explore Destinations Across India
        </h1>
        <p className={`text-sm sm:text-base max-w-2xl ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
          Browse verified tourist destinations across 16 states — from the snowy Himalayas and Rajasthani forts to Kerala backwaters, Western Ghats, and tropical coastlines.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="space-y-4">
        <DestinationSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search by destination name, region, or keyword (e.g., Manali, skiing, lake)..."
        />

        <DestinationFilters
          selectedState={stateParam}
          onSelectState={handleStateChange}
          selectedTag={tagParam}
          onSelectTag={handleTagChange}
          states={states}
          tags={tags}
          onReset={handleReset}
        />
      </div>

      {/* Controls Strip: Location Origin & Sorting */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border text-xs ${
          isDark
            ? 'bg-[#141417] text-zinc-200 border-zinc-800'
            : 'bg-white border-zinc-200/90 text-zinc-700'
        }`}
      >
        <div className="flex items-center gap-2">
          <Navigation className={`w-4 h-4 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
          <span className="font-semibold">Departure Point:</span>
          <OriginSelector />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-semibold">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className={`border rounded-lg px-2.5 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-teal-600 ${
              isDark
                ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
                : 'bg-zinc-50 border-zinc-200 text-zinc-800'
            }`}
          >
            <option value="default">Default Order</option>
            <option value="distance">📍 Closest to Me (Distance)</option>
            <option value="name">Destination Name (A–Z)</option>
            <option value="elevation">Elevation (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <span>
          Showing {loading ? '...' : `${sortedDestinations.length} of ${total}`} Destinations
        </span>
        {(stateParam || tagParam || searchTerm || sortBy !== 'default') && (
          <span className="text-blue-600 font-bold normal-case">
            {sortBy === 'distance' ? `Sorted by distance from ${origin.name}` : 'Filters Active'}
          </span>
        )}
      </div>

      {/* Error notification if backend is unreachable */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          Failed to load destinations from backend. Please ensure the FastAPI backend is running.
        </div>
      )}

      {/* Destinations Grid */}
      <DestinationGrid destinations={sortedDestinations} loading={loading} />
    </div>
  );
}
