import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CloudSun,
  GitCompare,
  ArrowRight,
  Search,
  Sparkles,
  Calendar,
  Navigation,
  Code2,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { OriginSelector } from '../components/common/OriginSelector';
import { destinationApi } from '../services/destinationApi';
import type { Destination } from '../types/destination';

const QUICK_CATEGORIES = [
  { label: '❄️ Snow & Skiing', tag: 'snow' },
  { label: '🏰 Royal Heritage', tag: 'heritage' },
  { label: '🌴 Beaches & Coast', tag: 'beach' },
  { label: '☕ Hill Stations', tag: 'hill_station' },
  { label: '🛶 Lakes & Backwaters', tag: 'lake' },
  { label: '🕉️ Sacred Ghats', tag: 'spiritual' },
];

export function LandingPage() {
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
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
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[75vh] flex items-center justify-center bg-[#0A1628] text-white px-4 sm:px-6 lg:px-8 py-16 overflow-hidden border-b border-slate-800">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          {/* Student Project Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-blue-400" />
            <span className="text-xs font-medium text-slate-300">
              B.Tech Computer Science Project • By <strong className="text-white font-semibold">Parikshit Thakur</strong>
            </span>
          </div>

          {/* Headline */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
              Smart Travel Planner & <br />
              <span className="text-sky-400">
                Weather Analytics for India
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Calculate live driving distance from your location, view real-time Open-Meteo weather forecasts, fog alerts, and travel suitability scores for 50+ Indian destinations.
            </p>
          </div>

          {/* Origin Location Selector Strip */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-xs text-slate-400">Your Starting Point:</span>
            <OriginSelector />
          </div>

          {/* Interactive Search Bar */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2">
            <div className="flex flex-col sm:flex-row items-center bg-white rounded-2xl p-2 shadow-2xl gap-2 border border-slate-200">
              <div className="flex items-center gap-3 px-3.5 py-2 flex-1 w-full text-slate-800">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search destination (e.g. Manali, Jaipur, Goa, Munnar...)"
                  className="w-full text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" variant="primary" className="w-full sm:w-auto font-semibold px-7 shrink-0">
                Search
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </form>

          {/* Quick Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="text-xs text-slate-400 font-medium mr-1">Categories:</span>
            {QUICK_CATEGORIES.map(cat => (
              <Link
                key={cat.tag}
                to={`/explore?tag=${cat.tag}`}
                className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-all"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* --- FEATURED DESTINATIONS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Pan-India Destinations
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Popular Travel Destinations
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Check live distance from your location, altitude, and current weather before planning your journey.
            </p>
          </div>
          <Link to="/explore">
            <Button variant="outline" size="sm" className="font-semibold whitespace-nowrap">
              View All 50 Destinations
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- PROJECT FUNCTIONAL MODULES --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">System Modules</span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">Key Project Features</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Navigation className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Haversine Distance & Route Time</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Calculates real-world geodesic distance in kilometers between your GPS coordinates and any destination with estimated drive times.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Live Weather & 7-Day Forecast</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Fetches hourly temperatures, precipitation chances, wind speed, and fog risks directly from Open-Meteo meteorological endpoints.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Multi-Destination Comparison</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Compare up to 3 places simultaneously side-by-side to choose the best destination based on weather, elevation, and suitability scores.
            </p>
          </div>
        </div>
      </section>

      {/* --- STUDENT PROJECT CREDITS & TECH STACK CARD --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
              <Code2 className="w-4 h-4" />
              <span>Project Architecture & Tech Stack</span>
            </div>
            <h3 className="text-xl font-bold tracking-tight">Raahi360 Full-Stack Web System</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Developed by <strong>Parikshit Thakur</strong>. Built with <strong>Python 3.12 (FastAPI)</strong> on the backend, <strong>React 18 & TypeScript</strong> on the frontend, styled with <strong>Tailwind CSS</strong>, utilizing <strong>Leaflet</strong> for mapping and <strong>Open-Meteo API</strong> for live weather telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://github.com/parikshit-thakur25/raahi360"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              GitHub Source
            </a>
            <a
              href="https://parikshit07.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              Student Portfolio
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
