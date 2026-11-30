import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CloudSun,
  GitCompare,
  ArrowRight,
  Search,
  Calendar,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { OriginSelector } from '../components/common/OriginSelector';
import { destinationApi } from '../services/destinationApi';
import { useTheme } from '../context/ThemeContext';
import type { Destination } from '../types/destination';

export function LandingPage() {
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();

  useEffect(() => {
    destinationApi
      .getDestinations({ limit: 50 })
      .then(res => {
        const prioritySlugs = ['manali', 'jaipur', 'goa', 'munnar', 'varanasi', 'gulmarg'];
        const prioritized = prioritySlugs
          .map(slug => res.destinations.find(d => d.slug === slug))
          .filter((d): d is Destination => Boolean(d));
        const remainder = res.destinations.filter(d => !prioritySlugs.includes(d.slug));
        setFeaturedDestinations([...prioritized, ...remainder].slice(0, 6));
      })
      .catch(err => console.error('Failed to load featured destinations:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* --- HERO SECTION WITH LIVE NEON & GLASS SEARCH --- */}
      <section className="relative min-h-[68vh] flex items-center justify-center text-white px-4 sm:px-6 lg:px-8 py-16 overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          {/* Headline */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Pan-India Travel & Weather Intelligence
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12]">
              Smart Travel Planner & <br />
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                Weather Analytics for India
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Calculate live driving distance from your location, view real-time Open-Meteo weather forecasts, fog alerts, and travel suitability scores for 50+ Indian destinations.
            </p>
          </div>

          {/* Origin Location Selector Strip */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-xs text-slate-400 font-medium">Your Starting Point:</span>
            <OriginSelector />
          </div>

          {/* Interactive Glass Search Bar */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2">
            <div
              className={`flex flex-col sm:flex-row items-center rounded-2xl p-2 gap-2 border transition-all ${
                isDark
                  ? 'bg-slate-900/80 backdrop-blur-xl border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] focus-within:border-cyan-400'
                  : 'bg-white/95 backdrop-blur-xl border-slate-200 shadow-2xl focus-within:border-blue-500'
              }`}
            >
              <div className="flex items-center gap-3 px-3.5 py-2 flex-1 w-full text-slate-800">
                <Search className="w-5 h-5 text-cyan-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search destination (e.g. Manali, Jaipur, Goa, Munnar...)"
                  className={`w-full text-sm sm:text-base font-semibold placeholder:text-slate-400 bg-transparent focus:outline-none ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                variant="primary"
                className="w-full sm:w-auto font-bold px-7 shrink-0 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.3)] border-0"
              >
                Search
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* --- FEATURED DESTINATIONS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Pan-India Destinations
            </span>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Popular Travel Destinations
            </h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Check live distance from your location, altitude, and current weather before planning your journey.
            </p>
          </div>
          <Link to="/explore">
            <Button
              variant="outline"
              size="sm"
              className={`font-bold whitespace-nowrap ${
                isDark
                  ? 'bg-slate-900/60 border-cyan-500/30 text-cyan-300 hover:bg-slate-800 hover:border-cyan-400'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
              }`}
            >
              View All 50 Destinations
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- PROJECT FUNCTIONAL MODULES (GLASSY CARDS) --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">System Modules</span>
          <h2 className={`text-2xl font-black tracking-tight mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Key Project Features
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`p-6 rounded-2xl border transition-all ${
              isDark
                ? 'glass-card hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white'
                : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.2)]">
              <Navigation className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black mt-3">Geodesic Highway Road Distance</h3>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              Calculates real-world highway detour distance and driving time between your location and any destination across India.
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl border transition-all ${
              isDark
                ? 'glass-card hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white'
                : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(56,189,248,0.2)]">
              <CloudSun className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black mt-3">Live Open-Meteo Weather</h3>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              Fetches hourly temperatures, precipitation chances, wind speed, and fog risks directly from Open-Meteo meteorological endpoints.
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl border transition-all ${
              isDark
                ? 'glass-card hover:border-purple-400/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] text-white'
                : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.2)]">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black mt-3">Multi-Destination Comparison</h3>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              Compare up to 3 places simultaneously side-by-side to choose the best destination based on weather, elevation, and suitability scores.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
