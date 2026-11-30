import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CloudSun,
  ShieldAlert,
  Sparkles,
  GitCompare,
  ArrowRight,
  MapPin,
  Mountain,
  Eye,
  Calendar,
  Search,
  Wind,
  CheckCircle2,
  TrendingUp,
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
    <div className="space-y-20 pb-20">
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[80vh] flex items-center justify-center bg-[#0A1628] text-white px-4 sm:px-6 lg:px-8 py-20 overflow-hidden border-b border-slate-800">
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
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Know Your Destination <br />
              <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-teal-300 bg-clip-text text-transparent">
                Before You Go.
              </span>
            </h1>
            <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Real-time weather telemetry, visibility forecasts, fog risk, air quality, and travel suitability scores for 50+ iconic destinations across India.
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

      {/* --- STATS STRIP --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xl grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">50+</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">Curated Destinations</p>
            <p className="text-[11px] text-slate-400">16 States & UTs across India</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 tracking-tight">15 Min</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">Live Telemetry</p>
            <p className="text-[11px] text-slate-400">Real-time weather & atmospheric feeds</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-teal-600 tracking-tight">0–100</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">Raahi Score™</p>
            <p className="text-[11px] text-slate-400">Dynamic suitability rating</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">5 Profiles</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">Personalized Scoring</p>
            <p className="text-[11px] text-slate-400">Snow, sun, family, or adventure</p>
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

      {/* --- HOW IT WORKS --- */}
      <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
            Travel Intelligence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            How Raahi360 Works
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Unlike booking engines that only push hotel rooms, Raahi360 focuses on destination reality so you never arrive unprepared.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">
              01
            </div>
            <h3 className="text-base font-bold text-white">Discover by Season & Vibe</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Browse 50 destinations across 16 states filtered by weather preferences, snowfall, hill station altitudes, or coastal relaxation.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-sm border border-teal-500/30">
              02
            </div>
            <h3 className="text-base font-bold text-white">Analyse Live Conditions</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Review current temperature, feels-like, wind speed, visibility, fog risk alerts, air quality (AQI), and 7-day weather outlooks.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm border border-sky-500/30">
              03
            </div>
            <h3 className="text-base font-bold text-white">Decide with the Raahi Score™</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Check transparent suitability scores (0–100), compare up to three destinations side-by-side, and evaluate specific trip dates.
            </p>
          </div>
        </div>
      </section>

      {/* --- CORE PLATFORM CAPABILITIES --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Built for India's Diverse Climates
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Everything You Need Before Traveling
          </h2>
          <p className="text-sm text-slate-500">
            From Himalayan snowfall to desert night chills and coastal monsoons, make confident travel plans.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:shadow-md transition-shadow">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Live Weather & 7-Day Forecast</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Temperature, humidity, precipitation chances, wind speed, and hourly curves for the next 7 days.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:shadow-md transition-shadow">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Visibility & Fog Risk</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Accurate visibility in meters and dense fog warnings for mountain roads, highway drives, and flights.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:shadow-md transition-shadow">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Tri-Destination Comparison</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Compare 3 places (e.g. Manali vs Auli vs Gulmarg or Goa vs Kerala) side-by-side to choose the winner.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:shadow-md transition-shadow">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">AI Travel Assistant</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Conversational travel recommendations backed by verified weather telemetry and regional data.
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
