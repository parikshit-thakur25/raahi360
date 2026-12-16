import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Mountain,
  Wind,
  Droplets,
  Gauge,
  Eye,
  AlertTriangle,
  Sun,
  Sunset,
  Sunrise,
  ShieldCheck,
  Calendar,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Info,
  Navigation,
  Car,
  Route,
  Signal,
  CheckSquare,
  Square,
  Share2,
  Calculator,
  X,
  Copy,
  Check,
  BatteryCharging,
  ShieldAlert,
} from 'lucide-react';
import { useUserLocation } from '../context/LocationContext';
import { useTheme } from '../context/ThemeContext';
import { OriginSelector } from '../components/common/OriginSelector';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

import { intelligenceApi, type DestinationIntelligence } from '../services/intelligenceApi';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { formatElevation, formatTag } from '../utils/formatters';

const PREFERENCE_PROFILES = [
  { id: 'general', label: 'Balanced General', icon: '⚖️' },
  { id: 'snow_seeker', label: 'Snow Seeker', icon: '❄️' },
  { id: 'clear_skies', label: 'Clear Skies', icon: '☀️' },
  { id: 'family', label: 'Family & Comfort', icon: '👨‍👩‍👧' },
  { id: 'adventure', label: 'High Adventure', icon: '🧗' },
] as const;

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<string>('general');
  const [intel, setIntel] = useState<DestinationIntelligence | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [showAlgoModal, setShowAlgoModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [packedItems, setPackedItems] = useState<Record<string, boolean>>({});
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Global tactile keyboard shortcuts: 1-5 for profiles, Esc to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setShowAlgoModal(false);
      } else if (e.key === '1') {
        setProfile('general');
      } else if (e.key === '2') {
        setProfile('snow_seeker');
      } else if (e.key === '3') {
        setProfile('clear_skies');
      } else if (e.key === '4') {
        setProfile('family');
      } else if (e.key === '5') {
        setProfile('adventure');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2400);
  };

  const togglePacked = (itemKey: string) => {
    setPackedItems(prev => ({ ...prev, [itemKey]: !prev[itemKey] }));
  };

  const fetchIntelligence = async (selectedProfile: string, forceRefresh: boolean = false) => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await intelligenceApi.getDestinationIntelligence(slug, selectedProfile, forceRefresh);
      setIntel(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch destination intelligence');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntelligence(profile);
  }, [slug, profile]);

  if (loading && !intel) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !intel) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Destination Not Found or Offline</h2>
        <p className="text-sm text-slate-600">{error || 'Could not load telemetry for this destination.'}</p>
        <Link to="/explore">
          <Button variant="primary">Return to Explore</Button>
        </Link>
      </div>
    );
  }

  const { destination, weather, air_quality, forecast, raahi_score, live_road_status } = intel;
  const { origin, getDistanceTo } = useUserLocation();
  const distance = getDistanceTo(destination.latitude, destination.longitude);

  // Raahi score color mapping
  const getScoreColorClass = (score: number) => {
    if (score >= 80) return isDark ? 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10' : 'text-emerald-600 border-emerald-500 bg-emerald-50';
    if (score >= 60) return isDark ? 'text-teal-600 dark:text-teal-400 border-cyan-500/50 bg-teal-500/10' : 'text-blue-600 border-blue-500 bg-blue-50';
    if (score >= 40) return isDark ? 'text-amber-400 border-amber-500/50 bg-amber-500/10' : 'text-amber-600 border-amber-500 bg-amber-50';
    return isDark ? 'text-rose-400 border-rose-500/50 bg-rose-500/10' : 'text-rose-600 border-rose-500 bg-rose-50';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return 'score-excellent';
    if (score >= 60) return 'score-good';
    if (score >= 40) return 'score-mixed';
    return 'score-poor';
  };

  const photos = destination.photos && destination.photos.length > 0
    ? destination.photos
    : [`/images/destinations/${destination.slug}.jpg`];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-20">
      {/* Top Navigation & Transit Distance Banner */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/explore" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to all destinations
          </Link>
          <div className="flex items-center gap-3">
            {/* Live Telemetry Pulse Beacon */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-mono">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Live Telemetry Active</span>
            </div>

            {/* Share Trip Snapshot Button */}
            <button
              onClick={handleShare}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                copiedLink
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 '
                  : isDark
                  ? 'bg-slate-800/80 text-slate-300 border-slate-700/80 hover:bg-slate-700 hover:text-white'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
              title="Copy shareable trip link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Share Trip'}</span>
            </button>

            <button
              onClick={() => fetchIntelligence(profile, true)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
              title="Refresh live weather (bypass cache)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Driving Distance & Departure Location Bar */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border text-xs ${
            isDark ? 'bg-[#141417] border-zinc-800 text-slate-200' : 'bg-white border-slate-200/90 shadow-2xs text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/30 flex items-center justify-center shrink-0 ">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <span>Road distance from <strong>{origin.name}</strong> to {destination.name}: </span>
              <strong className="text-teal-600 dark:text-teal-400 font-bold text-sm ml-1">{distance.formatted}</strong>
              <span className={`font-medium ml-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>({distance.driveTime})</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 hidden md:inline">Change Departure:</span>
            <OriginSelector />
          </div>
        </div>
      </div>

      {/* --- HERO BANNER & GALLERY --- */}
      <div
        className={`rounded-2xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${
          isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
        }`}
      >
        {/* Main Photo Gallery */}
        <div className="lg:col-span-7 relative h-72 sm:h-96 lg:h-full min-h-[380px] bg-slate-900">
          <img
            src={photos[activePhotoIdx]}
            alt={destination.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = `/images/destinations/${destination.slug}.jpg`;
              if (target.src !== fallback) {
                target.src = fallback;
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

          {/* Photo Switcher dots */}
          {photos.length > 1 && (
            <div className="absolute bottom-4 left-4 flex gap-2 z-10">
              {photos.map((_photo: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setActivePhotoIdx(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    activePhotoIdx === i ? 'w-6 bg-white' : 'bg-white/50 hover:bg-white/80'
                  }`}
                  aria-label={`View photo ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Location Badges on photo */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-zinc-900/90 backdrop-blur-md text-white border border-white/10 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              {destination.state}
            </span>
            {destination.elevation_meters && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-zinc-900/90 backdrop-blur-md text-teal-700 dark:text-teal-300 border border-teal-500/30 flex items-center gap-1">
                <Mountain className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {destination.elevation_meters.toLocaleString()}m
              </span>
            )}
          </div>
        </div>

        {/* Destination Information & Quick Intel */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                {destination.region || destination.state}
              </span>
              <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {destination.name}
              </h1>
            </div>

            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {destination.description || destination.short_description}
            </p>

            {destination.tags && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {destination.tags.map((tag: string) => (
                  <Badge key={tag} variant="default" size="sm">
                    {formatTag(tag)}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Quick Condition Strip */}
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isDark ? 'bg-zinc-900/90 border-zinc-800' : 'bg-slate-50 border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Live Observation</span>
              <span className="text-teal-600 dark:text-teal-400 lowercase font-medium">{weather.observed_at.split('T')[0]}</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {weather.temperature_c}°C
                </div>
                <div className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  Feels like {weather.feels_like_c}°C • {weather.weather_condition}
                </div>
              </div>

              <div className="text-right">
                <span className={`text-xs font-bold block ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  {weather.fog_condition}
                </span>
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Vis: {weather.visibility_m >= 1000 ? `${(weather.visibility_m/1000).toFixed(1)}km` : `${weather.visibility_m}m`}
                </span>
              </div>
            </div>

            {weather.is_dense_fog_warning && (
              <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                Dense Fog Warning in effect. Expect reduced highway and pass visibility.
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Link to={`/compare?slugs=${destination.slug}`} className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className={`w-full justify-center font-bold ${
                  isDark ? 'bg-zinc-900/60 border-slate-700 text-slate-200 hover:border-cyan-400' : ''
                }`}
              >
                Compare with Others
              </Button>
            </Link>
            <Link to={`/trip-planner?dest=${destination.slug}`} className="flex-1">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-center font-bold bg-zinc-900 hover:bg-zinc-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white border-0 "
              >
                Plan Trip Dates
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* --- UNIFIED TRAVEL INTELLIGENCE & TELEMETRY ENGINE (2-COLUMN GRID) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (7 cols): Travel Suitability Diagnostics */}
        <section
          className={`lg:col-span-7 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-6 ${
            isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-100 dark:border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <h2 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Travel Suitability Diagnostic
                  </h2>
                  <button
                    onClick={() => setShowAlgoModal(true)}
                    className="ml-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition-all bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30 hover:bg-teal-500/15 "
                    title="Click to inspect scoring math and factor weights"
                  >
                    <Calculator className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                    <span>Inspect Algorithm</span>
                  </button>
                </div>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Dynamic multi-factor evaluation based on real-time meteorological feeds (Hotkeys: 1-5).
                </p>
              </div>

              {/* Preference Profile Selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                {PREFERENCE_PROFILES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setProfile(p.id)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      profile === p.id
                        ? isDark
                          ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/40 '
                          : 'bg-slate-900 text-white shadow-xs'
                        : isDark
                        ? 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{p.icon}</span>
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Score Dial + Factor Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Circular Gauge */}
              <div
                onClick={() => setShowAlgoModal(true)}
                className="sm:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl border text-center space-y-2 bg-slate-500/5 border-slate-200/60 dark:border-zinc-800 cursor-pointer group hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all"
                title="Click to inspect scoring math and factor weights"
              >
                <div className={`w-28 h-28 rounded-full border-8 flex flex-col items-center justify-center transition-all group-hover:scale-105 ${getScoreColorClass(raahi_score.overall_score)}`}>
                  <span className="text-3xl font-black tracking-tight">{raahi_score.overall_score}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">out of 100</span>
                </div>
                <div>
                  <div className={`text-sm font-bold flex items-center justify-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <span>{raahi_score.category}</span>
                    <Calculator className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Profile: {profile.replace('_', ' ')} • <span className="text-teal-600 dark:text-teal-400 underline underline-offset-2">Inspect Math</span>
                  </div>
                </div>
              </div>

              {/* Factors Sub-score breakdown */}
              <div className="sm:col-span-7 space-y-2.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Scoring Factor Telemetry
                </span>
                {raahi_score.factors && Object.entries(raahi_score.factors).map(([key, f]) => {
                  const pct = Math.max(0, Math.min(100, f.score));
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          {f.label || key.replace('_', ' ')}
                        </span>
                        <span className={`font-bold ${pct >= 75 ? 'text-emerald-500' : pct >= 50 ? 'text-teal-600 dark:text-teal-400' : 'text-amber-500'}`}>
                          {pct}/100
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pct >= 75
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : pct >= 50
                              ? 'bg-gradient-to-r from-teal-600 to-teal-500'
                              : 'bg-gradient-to-r from-amber-500 to-rose-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Condition Verdicts */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Road & Condition Verdicts
            </span>
            <div className="space-y-2">
              {raahi_score.key_reasons.map((reason, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs leading-relaxed ${
                    isDark
                      ? 'bg-zinc-900/60 border-zinc-800/80 text-slate-300'
                      : 'bg-slate-50 border-slate-200/60 text-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column (5 cols): Atmospheric Telemetry & Air Quality */}
        <section
          className={`lg:col-span-5 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-6 ${
            isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-4 border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Atmospheric & AQI Telemetry
                </h3>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Sensor
              </div>
            </div>

            {/* AQI Banner */}
            <div
              className={`p-4 rounded-2xl border space-y-3 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Air Quality Index
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-teal-600 dark:text-teal-400">{air_quality.aqi}</span>
                    <span className="text-xs font-semibold text-slate-400">AQI</span>
                  </div>
                </div>
                <Badge
                  variant={air_quality.aqi <= 50 ? 'emerald' : air_quality.aqi <= 100 ? 'sky' : 'amber'}
                  size="sm"
                >
                  {air_quality.category}
                </Badge>
              </div>

              {/* PM2.5 / PM10 Strip */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className={`p-2 rounded-xl border ${isDark ? 'bg-slate-800/40 border-slate-700/60 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <span className="text-[10px] text-slate-400 block font-medium">PM 2.5 Density</span>
                  <span className="font-bold">{air_quality.pm25} µg/m³</span>
                </div>
                <div className={`p-2 rounded-xl border ${isDark ? 'bg-slate-800/40 border-slate-700/60 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <span className="text-[10px] text-slate-400 block font-medium">PM 10 Density</span>
                  <span className="font-bold">{air_quality.pm10} µg/m³</span>
                </div>
              </div>

              <p className={`text-[11px] leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {air_quality.health_recommendation}
              </p>
            </div>

            {/* 4 Sensor Reading Blocks */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                  <span>Humidity</span>
                </div>
                <div className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {weather.humidity_pct}%
                </div>
              </div>

              <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Wind className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>Wind Velocity</span>
                </div>
                <div className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {weather.wind_speed_kmh} km/h
                </div>
              </div>

              <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Highway Visibility</span>
                </div>
                <div className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {weather.visibility_m >= 1000 ? `${(weather.visibility_m / 1000).toFixed(1)} km` : `${weather.visibility_m} m`}
                </div>
              </div>

              <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Solar Window</span>
                </div>
                <div className={`text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {weather.sunrise || '06:30'} — {weather.sunset || '18:15'}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-zinc-800">
            <span>Elevation: {destination.elevation_meters ? `${destination.elevation_meters.toLocaleString()} m` : 'Sea level'}</span>
            <span className="text-teal-600 dark:text-teal-400 font-medium">Open-Meteo High-Res</span>
          </div>
        </section>
      </div>

      {/* --- LIVE HIGHWAY TRANSIT & ROAD CONDITIONS PANEL --- */}
      {live_road_status && (
        <section
          className={`rounded-2xl border p-6 sm:p-7 space-y-6 ${
            isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-100 dark:border-zinc-800">
            <div>
              <div className="flex items-center gap-2">
                <Car className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Live Highway Transit & Mountain Pass Telemetry
                </h3>
              </div>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Dynamically calculated from live atmospheric sensors, surface friction, fog, and mountain pass elevation.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                live_road_status.hazard_level === 'severe'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : live_road_status.hazard_level === 'high'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : live_road_status.hazard_level === 'moderate'
                  ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  live_road_status.hazard_level === 'severe' ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'
                }`} />
                {live_road_status.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Grip & Traction Meter */}
            <div
              className={`p-4.5 rounded-2xl border space-y-3 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Road Grip & Traction</span>
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                  live_road_status.grip_score >= 80 ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                }`}>
                  {live_road_status.grip_score}/100 Index
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    live_road_status.grip_score >= 80
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : live_road_status.grip_score >= 55
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                      : 'bg-gradient-to-r from-rose-500 to-orange-400'
                  }`}
                  style={{ width: `${live_road_status.grip_score}%` }}
                />
              </div>
              <div className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <strong>Surface State:</strong> {live_road_status.traction_condition}
              </div>
            </div>

            {/* Driving Speed Recommendation */}
            <div
              className={`p-4.5 rounded-2xl border space-y-3 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Recommended Speed</span>
              <div className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {live_road_status.driving_speed_recommended}
              </div>
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <strong>Visibility Hazard:</strong> {live_road_status.visibility_hazard}
              </div>
            </div>

            {/* Pass Connectivity */}
            <div
              className={`p-4.5 rounded-2xl border space-y-3 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Pass & Highway Status</span>
              <div className="text-sm font-black text-teal-600 dark:text-teal-400">
                {live_road_status.pass_connectivity}
              </div>
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Continuous telemetry monitoring via Open-Meteo & IMD models.
              </div>
            </div>
          </div>

          {/* Live Road Notes */}
          {live_road_status.advisory_notes.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Live Road Advisory Bulletins
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {live_road_status.advisory_notes.map((note, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                      isDark ? 'bg-zinc-900/40 border-zinc-800 text-slate-300' : 'bg-slate-50 border-slate-200/60 text-slate-700'
                    }`}
                  >
                    <Route className="w-4 h-4 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
                    <span>{note}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* --- TELECOM & LIVE PACKING INTELLIGENCE (2-COLUMN GRID) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (5 cols): Route Cellular & Telecom Coverage */}
        {intel.network_coverage && (
          <section
            className={`lg:col-span-5 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 ${
              isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
            }`}
          >
            <div className="space-y-4">
              <div className="border-b pb-4 border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <Signal className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Route Telecom Intelligence
                  </h3>
                </div>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Live carrier signal reliability and roaming advisory for transit corridors.
                </p>
              </div>

              {/* 3 Operators Status Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className={`p-3 rounded-2xl border text-center space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Jio (5G)</span>
                  <div className="text-xs font-black text-teal-600 dark:text-teal-400 leading-tight">{intel.network_coverage.jio_status}</div>
                </div>

                <div className={`p-3 rounded-2xl border text-center space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Airtel</span>
                  <div className="text-xs font-black text-emerald-400 leading-tight">{intel.network_coverage.airtel_status}</div>
                </div>

                <div className={`p-3 rounded-2xl border text-center space-y-1 ${isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">BSNL</span>
                  <div className="text-xs font-black text-amber-400 leading-tight">{intel.network_coverage.bsnl_status}</div>
                </div>
              </div>

              {/* Corridor Realities */}
              <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed space-y-2 ${
                isDark ? 'bg-zinc-900/40 border-zinc-800/80 text-slate-300' : 'bg-slate-50 border-slate-200/70 text-slate-700'
              }`}>
                <div className="flex items-center gap-2 font-bold text-slate-400 uppercase text-[10px] tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>Verified Ground Report</span>
                </div>
                <p>{intel.network_coverage.corridor_summary}</p>
              </div>

              {intel.network_coverage.offline_advisory && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{intel.network_coverage.offline_advisory}</span>
                </div>
              )}
            </div>

            <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-zinc-800">
              <span>Telecom Registry: Pan-India Corridors</span>
              <span className="text-teal-600 dark:text-teal-400 font-medium font-mono">Live Carrier Status</span>
            </div>
          </section>
        )}

        {/* Right Column (7 cols): Dynamic Live Smart Packing Checklist */}
        {intel.smart_packing_checklist && intel.smart_packing_checklist.length > 0 && (
          <section
            className={`lg:col-span-7 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 ${
              isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
            }`}
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4 border-slate-100 dark:border-zinc-800">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                    <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Live Trip Preparedness & Packing Checklist
                    </h3>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Dynamically recommended items calculated from live temperature, rain odds, AQI, and altitude.
                  </p>
                </div>
                <div className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 w-fit shrink-0">
                  Packed: {Object.values(packedItems).filter(Boolean).length} / {intel.smart_packing_checklist.length}
                </div>
              </div>

              {/* Checklist Items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {intel.smart_packing_checklist.map((item, idx) => {
                  const itemKey = `${item.category}-${item.item}`;
                  const isDone = !!packedItems[itemKey];
                  return (
                    <div
                      key={idx}
                      onClick={() => togglePacked(itemKey)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 select-none ${
                        isDone
                          ? isDark
                            ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-400 opacity-70'
                            : 'bg-emerald-50/60 border-emerald-200 text-slate-500'
                          : isDark
                          ? 'bg-zinc-900/60 border-zinc-800 hover:border-slate-700 text-slate-200'
                          : 'bg-slate-50 border-slate-200/70 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <button className="mt-0.5 shrink-0 text-emerald-400">
                        {isDone ? <CheckSquare className="w-4 h-4 text-emerald-400" /> : <Square className="w-4 h-4 text-slate-400" />}
                      </button>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold leading-tight ${isDone ? 'line-through text-slate-500' : ''}`}>
                            {item.item}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                            item.priority === 'Essential'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}>
                            {item.priority}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 leading-snug">
                          <span className="font-semibold text-teal-600 dark:text-teal-400">{item.category}:</span> {item.reason}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-zinc-800">
              <span>Interactive Checklist • Click items to mark packed</span>
              <span className="text-emerald-400 font-medium">Smart Telemetry Driven</span>
            </div>
          </section>
        )}
      </div>

      {/* --- 7-DAY OUTLOOK & 24-HOUR PROGRESSION --- */}
      <section
        className={`rounded-2xl border p-6 sm:p-7 space-y-6 ${
          isDark ? 'bg-[#141417] border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4 border-slate-100 dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                7-Day Meteorological Outlook
              </h3>
            </div>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Daily temperature boundaries, precipitation odds, and atmospheric state.
            </p>
          </div>
          <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20 w-fit">
            7-Day Synoptic Forecast
          </span>
        </div>

        {/* Multi-Day Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {forecast.daily.map((day, idx) => (
            <div
              key={day.date}
              className={`p-3.5 rounded-2xl border text-center space-y-2 transition-all flex flex-col justify-between ${
                idx === 0
                  ? isDark
                    ? 'bg-teal-500/10 border-teal-500/40 '
                    : 'bg-blue-50/70 border-blue-200 shadow-xs'
                  : isDark
                  ? 'bg-zinc-900/60 border-zinc-800 hover:border-slate-700'
                  : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div>
                <div className={`text-xs font-bold ${idx === 0 ? 'text-teal-600 dark:text-teal-400' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {idx === 0 ? 'Today' : day.day_name}
                </div>
                <div className="text-[10px] text-slate-400">{day.date.slice(5)}</div>
              </div>

              <div className="text-2xl my-1">
                {day.snow_prob_pct > 20 ? '❄️' : day.rain_prob_pct > 30 ? '🌧️' : day.temp_max_c > 25 ? '☀️' : '⛅'}
              </div>

              <div>
                <div className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {day.temp_max_c}° <span className="text-xs font-normal text-slate-400">/ {day.temp_min_c}°</span>
                </div>
                <div className={`text-[10px] font-medium mt-0.5 line-clamp-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {day.weather_condition}
                </div>
              </div>

              <div className="pt-1">
                {day.snow_prob_pct > 0 ? (
                  <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">
                    {Math.round(day.snow_prob_pct)}% snow
                  </span>
                ) : day.rain_prob_pct > 0 ? (
                  <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {Math.round(day.rain_prob_pct)}% rain
                  </span>
                ) : (
                  <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400">
                    Dry / Fair
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 24-Hour Hourly Temperature Curve */}
        {forecast.hourly_24h && forecast.hourly_24h.length > 0 && (
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>24-Hour Diurnal Temperature Trend</span>
              <span className="text-slate-400">Degrees Celsius (°C)</span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecast.hourly_24h}>
                  <defs>
                    <linearGradient id="tempGradientDetail" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#334155' : '#E2E8F0'} />
                  <XAxis dataKey="time" stroke={isDark ? '#64748B' : '#94A3B8'} fontSize={10} tickLine={false} />
                  <YAxis stroke={isDark ? '#64748B' : '#94A3B8'} fontSize={10} tickLine={false} unit="°" />
                  <Tooltip
                    formatter={(val: any) => [`${val}°C`, 'Temperature']}
                    labelFormatter={(label) => `Time: ${label}`}
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      color: isDark ? '#FFFFFF' : '#0F172A',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="temperature_c"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#tempGradientDetail)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* --- SEASONAL GUIDE & BEST TIME TO VISIT --- */}
      {destination.seasonal_info && (
        <section
          className={`rounded-2xl border p-6 sm:p-7 space-y-6 ${
            isDark ? 'bg-[#141417] border-zinc-800 text-white' : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
          }`}
        >
          <div className="border-b pb-4 border-slate-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Best Time to Visit & Seasonal Guide
              </h3>
            </div>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Recommended seasonal windows, monsoon considerations, and regional climate patterns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div
              className={`p-4 rounded-2xl border space-y-2.5 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Best Months to Visit
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(destination.seasonal_info.best_months || []).map((m: string) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <p className={`text-[11px] leading-relaxed pt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Prime outdoor conditions with high visibility, comfortable daytime temperatures, and minimal transit disruptions.
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border space-y-2.5 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Monsoon / Months to Avoid
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(destination.seasonal_info.avoid_months && destination.seasonal_info.avoid_months.length > 0
                  ? destination.seasonal_info.avoid_months
                  : ['None']
                ).map((m: string) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <p className={`text-[11px] leading-relaxed pt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Elevated precipitation risks or intense monsoon downpours. Mountain highways may experience reduced traction.
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border space-y-2.5 ${
                isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                Winter Season Info & Gear
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {destination.seasonal_info.winter || 'Crisp winter weather. Light to warm thermal clothing recommended for mountain evenings.'}
              </p>
              <div className="text-[11px] text-slate-400 pt-1">
                Pack layered woolens and windbreakers for elevation drops.
              </div>
            </div>
          </div>
        </section>
      )}

      {/* --- INSPECT ALGORITHM & MATHEMATICAL WEIGHTING MODAL --- */}
      {showAlgoModal && raahi_score.algorithm_breakdown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 sm:p-7 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto ${
              isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowAlgoModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-1.5 pr-8">
              <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Calculator className="w-4 h-4" />
                <span>Open Telemetry Scoring Formula</span>
              </div>
              <h3 className="text-2xl font-black tracking-tight">
                Raahi Telemetry Scoring Architecture
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Transparent, non-black-box suitability formula dynamically weighted for the <strong>{raahi_score.preference_profile.replace('_', ' ')}</strong> traveler profile.
              </p>
            </div>

            {/* Formula Block */}
            <div className={`p-4 rounded-2xl border font-mono text-xs space-y-2 ${
              isDark ? 'bg-slate-950 border-teal-500/30 text-teal-700 dark:text-teal-300' : 'bg-slate-50 border-cyan-200 text-cyan-900'
            }`}>
              <div className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>General Mathematical Equation</div>
              <div className={`text-sm font-bold tracking-wide ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                {raahi_score.algorithm_breakdown.formula}
              </div>
              <div className={`text-[11px] font-sans leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {raahi_score.algorithm_breakdown.explanation}
              </div>
            </div>

            {/* Scoring Factor Contribution Breakdown */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Factor Contributions & Dynamic Profile Weights
              </span>

              <div className="space-y-2.5">
                {Object.entries(raahi_score.algorithm_breakdown.factor_points).map(([factorKey, pts]) => {
                  const weightPct = raahi_score.algorithm_breakdown?.weights_percent[factorKey] || 20;
                  const factorObj = raahi_score.factors[factorKey === 'road_grip' ? 'advisory' : factorKey];
                  const label = factorObj?.label || factorKey.replace('_', ' ').toUpperCase();
                  const rawFactorScore = factorObj?.score ?? 80;

                  return (
                    <div
                      key={factorKey}
                      className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                        isDark ? 'bg-slate-800/40 border-zinc-800' : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold flex items-center gap-2">
                          <span>{label}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isDark ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200/80 text-zinc-700'}`}>
                            Weight: {weightPct}%
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Raw Factor Score: {rawFactorScore}/100 × {weightPct}%
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-black text-teal-600 dark:text-teal-400">
                          +{pts} pts
                        </div>
                        <div className="text-[10px] text-slate-400">contributed</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Total Tally Footer */}
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Overall Computed Suitability</span>
                <span className="text-xs text-slate-300">Raw Sum: {raahi_score.algorithm_breakdown.calculated_raw_score.toFixed(1)} / 100</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-emerald-400">{raahi_score.overall_score} / 100</span>
                <span className="text-[11px] font-bold block text-emerald-300">{raahi_score.category}</span>
              </div>
            </div>

            {/* Dismiss note */}
            <div className="text-center pt-1">
              <button
                onClick={() => setShowAlgoModal(false)}
                className="text-xs text-slate-400 hover:text-white transition-colors underline underline-offset-4"
              >
                Close breakdown (or press Esc)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
