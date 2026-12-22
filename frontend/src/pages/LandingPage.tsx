import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CloudSun,
  GitCompare,
  ArrowRight,
  Search,
  Navigation,
  Sparkles,
  MapPin,
  ShieldCheck,
  Calendar,
  Layers,
  Cpu,
  Route,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { OriginSelector } from '../components/common/OriginSelector';
import { destinationApi } from '../services/destinationApi';
import { useTheme } from '../context/ThemeContext';
import type { Destination } from '../types/destination';

export function LandingPage() {
  const [allDestinations, setAllDestinations] = useState<Destination[]>([]);
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [totalCount, setTotalCount] = useState<number>(40);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const shortcutLabel = isMac ? '⌘K' : 'Ctrl+K';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const isSlash = e.key === '/' && document.activeElement !== searchInputRef.current;
      if (isCmdK) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (isSlash) {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    destinationApi
      .getDestinations({ limit: 50 })
      .then(res => {
        setAllDestinations(res.destinations);
        if (res.total && res.total > 0) setTotalCount(res.total);
        const prioritySlugs = ['vaishno-devi', 'manali', 'jaipur', 'goa', 'munnar', 'gulmarg'];
        const prioritized = prioritySlugs
          .map(slug => res.destinations.find(d => d.slug === slug))
          .filter((d): d is Destination => Boolean(d));
        const remainder = res.destinations.filter(d => !prioritySlugs.includes(d.slug));
        setFeaturedDestinations([...prioritized, ...remainder].slice(0, 6));
      })
      .catch(err => console.error('Failed to load featured destinations:', err))
      .finally(() => setLoading(false));
  }, []);

  const searchSuggestions = searchQuery.trim()
    ? allDestinations
        .filter(d => {
          const q = searchQuery.trim().toLowerCase();
          return (
            d.name.toLowerCase().includes(q) ||
            d.state.toLowerCase().includes(q) ||
            (d.region || '').toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchSuggestions.length === 1) {
      navigate(`/destination/${searchSuggestions[0].slug}`);
      return;
    }
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const quickLaunchChips = [
    { name: 'Vaishno Devi', slug: 'vaishno-devi' },
    { name: 'Manali', slug: 'manali' },
    { name: 'Rishikesh', slug: 'rishikesh' },
    { name: 'Leh', slug: 'leh' },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[58vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-visible">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          {/* Headline */}
          <div className="space-y-3">
            <h1
              className={`text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] ${
                isDark ? 'text-zinc-100' : 'text-zinc-900'
              }`}
            >
              Smart Travel Planner &amp; <br />
              <span className={isDark ? 'text-teal-400' : 'text-teal-700'}>
                Weather Analytics for India
              </span>
            </h1>
            <p
              className={`text-sm sm:text-base max-w-2xl mx-auto leading-relaxed ${
                isDark ? 'text-zinc-400' : 'text-zinc-600'
              }`}
            >
              Calculate live driving distance from your location, view real-time Open-Meteo weather forecasts, fog alerts, and travel suitability scores for {totalCount}+ Indian destinations.
            </p>
          </div>

          {/* Origin Location Selector Strip */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className={`text-xs font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
              Your Starting Point:
            </span>
            <OriginSelector />
          </div>

          {/* Interactive Search Bar with Live Autocomplete */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-1 relative z-30">
            <div
              className={`flex flex-col sm:flex-row items-center rounded-xl p-1.5 gap-2 border transition-colors ${
                isDark
                  ? 'bg-[#141417] border-zinc-800 focus-within:border-teal-500'
                  : 'bg-white border-zinc-200 shadow-sm focus-within:border-zinc-400'
              }`}
            >
              <div className="flex items-center gap-3 px-3 py-2 flex-1 w-full">
                <Search className="w-4 h-4 shrink-0 text-zinc-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search destination (e.g. Vaishno Devi, Manali, Jaipur, Goa, Munnar...)"
                  className={`w-full text-sm sm:text-base font-medium placeholder:text-zinc-400 bg-transparent focus:outline-none ${
                    isDark ? 'text-zinc-100' : 'text-zinc-900'
                  }`}
                />
                <kbd className={`hidden sm:inline-block px-2 py-0.5 text-[11px] font-mono font-semibold rounded border shrink-0 ${
                  isDark ? 'bg-zinc-800 text-zinc-400 border-zinc-700' : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                }`}>
                  {shortcutLabel}
                </kbd>
              </div>
              <Button
                type="submit"
                size="lg"
                variant="primary"
                className={`w-full sm:w-auto font-semibold px-6 shrink-0 border-0 rounded-lg ${
                  isDark
                    ? 'bg-teal-600 hover:bg-teal-500 text-white'
                    : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                }`}
              >
                Search
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>

            {/* Live Autocomplete Suggestions Dropdown */}
            {searchFocused && searchSuggestions.length > 0 && (
              <div
                className={`absolute left-0 right-0 mt-2 rounded-xl border shadow-lg overflow-hidden text-left z-40 ${
                  isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-zinc-200'
                }`}
              >
                {searchSuggestions.map(dest => (
                  <button
                    key={dest.id}
                    type="button"
                    onMouseDown={() => navigate(`/destination/${dest.slug}`)}
                    className={`w-full px-4 py-2.5 flex items-center justify-between text-sm transition-colors ${
                      isDark
                        ? 'hover:bg-zinc-800/70 text-zinc-100 border-b border-zinc-800/60 last:border-b-0'
                        : 'hover:bg-zinc-50 text-zinc-900 border-b border-zinc-100 last:border-b-0'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
                      <span className="font-semibold">{dest.name}</span>
                      <span className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {dest.state}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* Quick-Start Destination Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className={`text-xs font-medium ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
              Quick jump:
            </span>
            {quickLaunchChips.map(chip => (
              <Link
                key={chip.slug}
                to={`/destination/${chip.slug}`}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  isDark
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-teal-500/50 hover:text-teal-300'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-900'
                }`}
              >
                {chip.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* --- FEATURED DESTINATIONS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className={`text-xs font-mono font-semibold uppercase tracking-wider ${isDark ? 'text-teal-400' : 'text-teal-700'}`}>
              Pan-India Destinations
            </span>
            <h2 className={`text-2xl sm:text-3xl font-bold tracking-tight mt-1 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
              Popular Travel Destinations
            </h2>
            <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
              Check live road distance from your departure city, elevation, and current atmospheric telemetry.
            </p>
          </div>
          <Link to="/explore">
            <Button
              variant="outline"
              size="sm"
              className={`font-semibold whitespace-nowrap rounded-lg ${
                isDark
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
              }`}
            >
              View All Destinations
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- SYSTEMATIC ENGINEERING OVERVIEW & WORKFLOW --- */}
      <section id="methodology" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div
          className={`p-6 sm:p-8 rounded-2xl border space-y-6 transition-colors ${
            isDark
              ? 'bg-[#141417] border-zinc-800'
              : 'bg-white border-zinc-200/90 shadow-xs'
          }`}
        >
          {/* Header & Informative Paragraph */}
          <div className="space-y-3 max-w-3xl">
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
              isDark ? 'bg-zinc-900 text-teal-400 border-zinc-800' : 'bg-zinc-50 text-teal-700 border-zinc-200'
            }`}>
              <Cpu className="w-3 h-3" />
              System Architecture &amp; Methodology
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
              How Raahi360 Analyzes Travel Conditions Across India
            </h2>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Raahi360 is built to eliminate travel guesswork caused by India's unpredictable micro-climates. From high-altitude Himalayan mountain passes in Jammu & Kashmir and Uttarakhand to the Thar Desert and tropical coastlines of Kerala and Goa, the platform connects directly with Open-Meteo meteorological endpoints, computes terrain-calibrated highway driving distances, and calculates composite suitability scores to help travelers make informed decisions.
            </p>
          </div>

          {/* Systematic 4-Stage Processing Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {/* Stage 1 */}
            <div
              className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                isDark
                  ? 'bg-[#18181B] border-zinc-800 hover:border-zinc-700'
                  : 'bg-zinc-50 border-zinc-200/80 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-7 h-7 rounded-md font-mono flex items-center justify-center font-semibold text-xs border ${
                  isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-white text-zinc-700 border-zinc-200'
                }`}>
                  01
                </div>
                <Route className={`w-4 h-4 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
              </div>
              <h3 className={`text-sm font-semibold ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Highway Distance &amp; Detours
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Applies calibrated Indian highway coefficients (~1.74x for northern mountain corridors like NH 44) to provide accurate road driving distances rather than misleading straight flight paths.
              </p>
            </div>

            {/* Stage 2 */}
            <div
              className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                isDark
                  ? 'bg-[#18181B] border-zinc-800 hover:border-zinc-700'
                  : 'bg-zinc-50 border-zinc-200/80 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-7 h-7 rounded-md font-mono flex items-center justify-center font-semibold text-xs border ${
                  isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-white text-zinc-700 border-zinc-200'
                }`}>
                  02
                </div>
                <CloudSun className={`w-4 h-4 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
              </div>
              <h3 className={`text-sm font-semibold ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Open-Meteo Live Telemetry
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Streams real-time temperature, hourly precipitation chances, snowfall probabilities, wind gusts, and visibility indices directly from Open-Meteo meteorological servers.
              </p>
            </div>

            {/* Stage 3 */}
            <div
              className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                isDark
                  ? 'bg-[#18181B] border-zinc-800 hover:border-zinc-700'
                  : 'bg-zinc-50 border-zinc-200/80 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-7 h-7 rounded-md font-mono flex items-center justify-center font-semibold text-xs border ${
                  isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-white text-zinc-700 border-zinc-200'
                }`}>
                  03
                </div>
                <ShieldCheck className={`w-4 h-4 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
              </div>
              <h3 className={`text-sm font-semibold ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Travel Suitability Scoring
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Generates a 0–100 composite score tailored to your travel preference—such as Snow Seeker, Clear Skies, Family, or High Adventure—highlighting optimal visit windows.
              </p>
            </div>

            {/* Stage 4 */}
            <div
              className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                isDark
                  ? 'bg-[#18181B] border-zinc-800 hover:border-zinc-700'
                  : 'bg-zinc-50 border-zinc-200/80 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-7 h-7 rounded-md font-mono flex items-center justify-center font-semibold text-xs border ${
                  isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-white text-zinc-700 border-zinc-200'
                }`}>
                  04
                </div>
                <Calendar className={`w-4 h-4 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
              </div>
              <h3 className={`text-sm font-semibold ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Predictive Trip Planning
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Simulates multi-day travel itineraries with historical weather fallbacks, day-by-day suitability ratings, packing checklists, and seasonal highway pass advisories.
              </p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
