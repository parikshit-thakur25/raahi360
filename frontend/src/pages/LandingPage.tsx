import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DestinationGrid } from '../components/destinations/DestinationGrid';
import { destinationApi } from '../services/destinationApi';
import type { Destination } from '../types/destination';

export function LandingPage() {
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    destinationApi
      .getDestinations({ limit: 6 })
      .then(res => setFeaturedDestinations(res.destinations))
      .catch(err => console.error('Failed to load featured destinations:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-gradient-to-b from-[#0A1628] via-[#0F1D36] to-[#0A1628] text-white px-4 sm:px-6 lg:px-8 py-20 overflow-hidden">
        {/* Subtle decorative background ambient glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 to-teal-400/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
          {/* Tag Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 backdrop-blur-md shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              Pan-India Travel Intelligence Platform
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
              Explore destinations across India, understand real-time weather, visibility, fog, air quality, and make data-driven travel decisions.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link to="/explore" className="w-full sm:w-auto">
              <Button size="lg" variant="primary" className="w-full sm:w-auto font-semibold shadow-lg shadow-blue-600/30">
                <Compass className="w-5 h-5 mr-1" />
                Explore 50+ Destinations
              </Button>
            </Link>
            <Link to="/trip-planner" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm">
                Plan Your Trip
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>

          {/* 3 Core Questions Raahi360 Answers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-8 text-left max-w-3xl mx-auto">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-xs">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">Question 1</span>
              <p className="text-sm font-semibold text-white mt-1">Where should I travel?</p>
              <p className="text-xs text-slate-400 mt-1">Pan-India discovery matched to current conditions and seasonal trends.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-xs">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Question 2</span>
              <p className="text-sm font-semibold text-white mt-1">When is the best time?</p>
              <p className="text-xs text-slate-400 mt-1">Multi-day forecasts & historical micro-climate models.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-xs">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Question 3</span>
              <p className="text-sm font-semibold text-white mt-1">Are conditions suitable?</p>
              <p className="text-xs text-slate-400 mt-1">Transparent Raahi Score aggregating weather, fog, AQI & advisories.</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- STATS STRIP --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xl grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">50+</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Curated Destinations</p>
            <p className="text-[11px] text-slate-400">16 States & UTs across India</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 tracking-tight">100%</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Transparent Metrics</p>
            <p className="text-[11px] text-slate-400">Never fabricate readings</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-teal-600 tracking-tight">0-100</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Raahi Score System</p>
            <p className="text-[11px] text-slate-400">Suitability indicator</p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Live</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Real-time Telemetry</p>
            <p className="text-[11px] text-slate-400">Open-Meteo & IMD models</p>
          </div>
        </div>
      </section>

      {/* --- FEATURED DESTINATIONS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Diverse Regional Coverage
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Top Tourist Destinations Across India
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              From snow-capped Himalayan peaks to Rajasthan deserts, Kerala backwaters, Goan coasts, and Eastern hills.
            </p>
          </div>
          <Link to="/explore">
            <Button variant="outline" size="sm" className="font-semibold whitespace-nowrap">
              Explore All 50+ Places
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <DestinationGrid destinations={featuredDestinations} loading={loading} />
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="bg-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
            Decision Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            How Raahi360 Intelligence Works
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Unlike conventional booking engines, Raahi360 delivers condition transparency so you never arrive in unexpected blizzards, zero visibility, or dense fog unprepared.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl bg-slate-800/70 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/30">
              01
            </div>
            <h3 className="text-lg font-bold text-white">Discover & Search</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Browse 29 Himalayan destinations filtered by state, elevation, family suitability, trekking trails, or snow availability.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl bg-slate-800/70 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-lg border border-teal-500/30">
              02
            </div>
            <h3 className="text-lg font-bold text-white">Analyse Live Telemetry</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Review current temperature, wind speed, visibility forecast, fog risk, particulate AQI, and official weather warnings.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl bg-slate-800/70 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-lg border border-sky-500/30">
              03
            </div>
            <h3 className="text-lg font-bold text-white">Decide with Confidence</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Inspect the transparent 0-100 Raahi Score, compare up to 3 destinations side by side, and consult the AI Travel Assistant.
            </p>
          </div>
        </div>
      </section>

      {/* --- CORE PLATFORM PILLARS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Comprehensive Travel Intelligence
          </span>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Built for Himalayan Complexity
          </h2>
          <p className="text-sm text-slate-600">
            Himalayan weather changes in hours, not days. Raahi360 delivers multi-layered intelligence modules.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Live Weather Telemetry</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Real-time temperature, feels-like, wind direction, rainfall probabilities, and 5-7 day forecasts via OpenWeatherMap & Open-Meteo.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Visibility & Fog Risk</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Critical for high mountain driving and flight connectivity at Srinagar, Shimla, and Kullu. Tracks fog forecasts and low-visibility events.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Tri-Destination Compare</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compare Gulmarg vs Manali vs Auli across temperature, snow probability, AQI, and suitability before booking leaves.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">AI Travel Assistant</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Grounds LLM responses in real backend observations and historical patterns. Transparent citations with zero hallucinated weather readings.
            </p>
          </div>
        </div>
      </section>

      {/* --- BOTTOM CTA --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#0A1628] via-[#111D35] to-[#1A2744] text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl border border-slate-800">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Explore the Himalayas with Real Intelligence?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Discover destinations across Uttarakhand, Himachal Pradesh, and Jammu & Kashmir backed by actual atmospheric measurements.
          </p>
          <div className="pt-2">
            <Link to="/explore">
              <Button size="lg" variant="teal" className="font-semibold shadow-lg shadow-teal-500/20">
                Start Exploring Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
