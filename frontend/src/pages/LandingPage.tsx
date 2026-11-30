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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { destinationApi } from '../services/destinationApi';
import type { Destination } from '../types/destination';

const QUICK_CATEGORIES = [
  { label: '❄️ Snow & Skiing', tag: 'snow' },
  { label: '🏰 Royal Heritage', tag: 'heritage' },
  { label: '🌴 Beaches & Coast', tag: 'beach' },
  { label: '☕ Tea Estates & Hills', tag: 'hill_station' },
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
    <div className="space-y-16 pb-16">
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[75vh] flex items-center justify-center bg-[#0A1628] text-white px-4 sm:px-6 lg:px-8 py-20 overflow-hidden border-b border-slate-800">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-teal-400" />
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              India's Travel Intelligence Platform
            </span>
          </div>

          {/* Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Know Your Destination <br />
              <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-teal-300 bg-clip-text text-transparent">
                Before You Go.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Real-time weather telemetry, visibility forecasts, fog risk, and suitability scores for 50+ iconic destinations across India.
            </p>
          </div>

          {/* Interactive Search Bar */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center bg-white rounded-2xl p-2 shadow-2xl gap-2 border border-slate-200">
              <div className="flex items-center gap-3 px-3.5 py-2 flex-1 w-full text-slate-800">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Where to? (e.g. Manali, Udaipur, Munnar, Goa, Auli...)"
                  className="w-full text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" variant="primary" className="w-full sm:w-auto font-semibold px-7 shrink-0">
                Check Conditions
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </form>

          {/* Quick Experience Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="text-xs text-slate-400 font-medium mr-1">Popular:</span>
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Pan-India Discovery
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Top Destinations Across India
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Explore snow peaks, royal palaces, coastal beaches, and backwaters with live weather and Raahi Scores.
            </p>
          </div>
          <Link to="/explore">
            <Button variant="outline" size="sm" className="font-semibold whitespace-nowrap">
              Explore All 50 Destinations
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- PRODUCT HIGHLIGHTS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Live Weather & Fog Risk</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Real-time atmospheric telemetry updated every 15 minutes. Check highway visibility, wind speeds, and 7-day outlooks.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Tri-Destination Comparison</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Compare 3 destinations side-by-side to find the ideal match for your dates based on weather, elevation, and suitability score.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">AI Travel Assistant</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Ask questions in natural language and get recommendations grounded in live telemetry across all regions in India.
            </p>
          </div>
        </div>
      </section>

      {/* --- BOTTOM CTA --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0A1628] text-white rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-xl border border-slate-800">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Plan Your Next Trip with Complete Confidence
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Discover destinations across 16 states in India with verified live weather, visibility forecasts, and the Raahi Score.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/explore">
              <Button size="lg" variant="primary" className="font-semibold shadow-md">
                <Compass className="w-4 h-4 mr-1.5" />
                Explore Destinations
              </Button>
            </Link>
            <Link to="/trip-planner">
              <Button size="lg" variant="outline" className="font-semibold text-white border-slate-700 hover:bg-slate-800">
                <Calendar className="w-4 h-4 mr-1.5" />
                Smart Trip Planner
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
