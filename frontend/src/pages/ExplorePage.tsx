import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, MapPin, Sparkles, Filter } from 'lucide-react';
import { DestinationSearch } from '../components/destinations/DestinationSearch';
import { DestinationFilters } from '../components/destinations/DestinationFilters';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { useDestinations, useStates, useTags } from '../hooks/useDestinations';

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const stateParam = searchParams.get('state') || '';
  const tagParam = searchParams.get('tag') || '';
  const searchParam = searchParams.get('search') || '';

  const [searchTerm, setSearchTerm] = useState(searchParam);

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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
          <Compass className="w-3.5 h-3.5" />
          Destination Discovery
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Explore Destinations Across India
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl">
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

      {/* Results Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <span>
          Showing {loading ? '...' : `${destinations.length} of ${total}`} Destinations
        </span>
        {(stateParam || tagParam || searchTerm) && (
          <span className="text-blue-600 font-bold normal-case">
            Filters Active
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
      <DestinationGrid destinations={destinations} loading={loading} />
    </div>
  );
}
