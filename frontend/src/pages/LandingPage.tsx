import { useState, useEffect } from 'react';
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

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* --- HERO SECTION WITH LIVE NEON & GLASS SEARCH --- */}
      <section className="relative min-h-[64vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          {/* Headline */}
          <div className="space-y-3">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-1 transition-all ${
                isDark
                  ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-blue-50 text-blue-700 border border-blue-200/90 shadow-xs'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`} />
              Pan-India Travel & Weather Intelligence
            </div>

            <h1
              className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Smart Travel Planner & <br />
              <span
                className={
                  isDark
                    ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(56,189,248,0.3)]'
                    : 'bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-700 bg-clip-text text-transparent'
                }
              >
                Weather Analytics for India
              </span>
            </h1>
            <p
              className={`text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed ${
                isDark ? 'text-slate-300 font-normal' : 'text-slate-700 font-medium'
              }`}
            >
              Calculate live driving distance from your location, view real-time Open-Meteo weather forecasts, fog alerts, and travel suitability scores for 50+ Indian destinations.
            </p>
          </div>

          {/* Origin Location Selector Strip */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>
              Your Starting Point:
            </span>
            <OriginSelector />
          </div>

          {/* Interactive Glass Search Bar */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-1">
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
                  placeholder="Search destination (e.g. Vaishno Devi, Manali, Jaipur, Goa, Munnar...)"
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
            <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Check live road distance from your departure city, elevation, and current atmospheric telemetry.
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
              View All Destinations
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- SYSTEMATIC ENGINEERING OVERVIEW & WORKFLOW --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`p-6 sm:p-8 rounded-3xl border space-y-6 transition-all ${
            isDark
              ? 'glass-card border-slate-700/60'
              : 'bg-white border-slate-200/90 shadow-md'
          }`}
        >
          {/* Header & Informative Paragraph */}
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Cpu className="w-3 h-3 text-cyan-400" />
              System Architecture & Methodology
            </div>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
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
              className={`p-4 rounded-2xl border space-y-2.5 transition-all ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800 hover:border-cyan-500/40 shadow-xs'
                  : 'bg-slate-50/80 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold text-xs">
                  01
                </div>
                <Route className="w-4 h-4 text-cyan-400" />
              </div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Highway Distance & Detours
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Applies calibrated Indian highway coefficients (~1.74x for northern mountain corridors like NH 44) to provide accurate road driving distances rather than misleading straight flight paths.
              </p>
            </div>

            {/* Stage 2 */}
            <div
              className={`p-4 rounded-2xl border space-y-2.5 transition-all ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800 hover:border-sky-500/40 shadow-xs'
                  : 'bg-slate-50/80 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-xs">
                  02
                </div>
                <CloudSun className="w-4 h-4 text-sky-400" />
              </div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Open-Meteo Live Telemetry
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Streams real-time temperature, hourly precipitation chances, snowfall probabilities, wind gusts, and visibility indices directly from Open-Meteo meteorological servers.
              </p>
            </div>

            {/* Stage 3 */}
            <div
              className={`p-4 rounded-2xl border space-y-2.5 transition-all ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800 hover:border-emerald-500/40 shadow-xs'
                  : 'bg-slate-50/80 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                  03
                </div>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Travel Suitability Scoring
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Generates a 0–100 composite score tailored to your travel preference—such as Snow Seeker, Clear Skies, Family, or High Adventure—highlighting optimal visit windows.
              </p>
            </div>

            {/* Stage 4 */}
            <div
              className={`p-4 rounded-2xl border space-y-2.5 transition-all ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800 hover:border-purple-500/40 shadow-xs'
                  : 'bg-slate-50/80 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold text-xs">
                  04
                </div>
                <Calendar className="w-4 h-4 text-purple-400" />
              </div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Predictive Trip Planning
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Simulates multi-day travel itineraries with historical weather fallbacks, day-by-day suitability ratings, packing checklists, and seasonal highway pass advisories.
              </p>
            </div>
          </div>

          {/* Bottom Intact Summary Strip (No empty space) */}
          <div
            className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                50+ Catalogued Destinations
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live Meteorological Endpoints
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                FastAPI + React 18 Full-Stack System
              </span>
            </div>

            <Link
              to="/explore"
              className="inline-flex items-center gap-1 font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Explore Full System
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
