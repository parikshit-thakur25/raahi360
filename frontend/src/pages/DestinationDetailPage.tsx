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
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const fetchIntelligence = async (selectedProfile: string) => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await intelligenceApi.getDestinationIntelligence(slug, selectedProfile);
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

  const { destination, weather, air_quality, forecast, raahi_score } = intel;
  const { origin, getDistanceTo } = useUserLocation();
  const distance = getDistanceTo(destination.latitude, destination.longitude);

  // Raahi score color mapping
  const getScoreColorClass = (score: number) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500 bg-emerald-50';
    if (score >= 60) return 'text-blue-500 border-blue-500 bg-blue-50';
    if (score >= 40) return 'text-amber-500 border-amber-500 bg-amber-50';
    return 'text-rose-500 border-rose-500 bg-rose-50';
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
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Live weather updated</span>
            <button
              onClick={() => fetchIntelligence(profile)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
              title="Refresh live weather"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Driving Distance & Departure Location Bar */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border text-xs ${
            isDark ? 'glass-card border-slate-700/60 text-slate-200' : 'bg-white border-slate-200/90 shadow-2xs text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(6,182,212,0.2)]">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <span>Road distance from <strong>{origin.name}</strong> to {destination.name}: </span>
              <strong className="text-cyan-400 font-bold text-sm ml-1">{distance.formatted}</strong>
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
        className={`rounded-3xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${
          isDark ? 'glass-card border-slate-700/60' : 'bg-white border-slate-200/90 shadow-xs'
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
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 backdrop-blur-md text-white border border-white/10 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              {destination.state}
            </span>
          </div>
        </div>

        {/* Destination Information & Quick Intel */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                {destination.region || destination.state}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {destination.name}
              </h1>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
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
              isDark ? 'bg-slate-900/80 border-slate-700/70' : 'bg-slate-50 border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Live Observation</span>
              <span className="text-cyan-400 lowercase font-medium">{weather.observed_at.split('T')[0]}</span>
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
                  isDark ? 'bg-slate-900/60 border-slate-700 text-slate-200 hover:border-cyan-400' : ''
                }`}
              >
                Compare with Others
              </Button>
            </Link>
            <Link to={`/trip-planner?dest=${destination.slug}`} className="flex-1">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-center font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-0 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                Plan Trip Dates
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* --- TRAVEL SUITABILITY SCORE --- */}
      <section
        className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${
          isDark ? 'glass-card border-slate-700/60' : 'bg-white border-slate-200/90 shadow-xs'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Travel Suitability Score
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Calculated from current weather, air quality, visibility, and precipitation.
            </p>
          </div>

          {/* Profile Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PREFERENCE_PROFILES.map(p => (
              <button
                key={p.id}
                onClick={() => setProfile(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  profile === p.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Score & Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Main Score Dial Card */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
            <div className="relative inline-flex items-center justify-center">
              <div className={`w-32 h-32 rounded-full border-8 flex flex-col items-center justify-center ${getScoreColorClass(raahi_score.overall_score)}`}>
                <span className="text-4xl font-black tracking-tight">{raahi_score.overall_score}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">out of 100</span>
              </div>
            </div>

            <div>
              <div className="text-base font-bold text-slate-900">{raahi_score.category}</div>
              <p className="text-xs text-slate-500 mt-0.5">
                For {profile.replace('_', ' ')} travel
              </p>
            </div>
          </div>

          {/* Current Conditions Summary List */}
          <div className="lg:col-span-8 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Current Conditions Summary
            </h3>
            {raahi_score.key_reasons.length > 0 ? (
              <div className="space-y-2">
                {raahi_score.key_reasons.map((reason, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Conditions are normal for this season.</p>
            )}
          </div>
        </div>
      </section>

      {/* --- 24-HOUR HOURLY TEMPERATURE CHART --- */}
      {forecast.hourly_24h && forecast.hourly_24h.length > 0 && (
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                24-Hour Temperature Trend
              </h3>
              <p className="text-xs text-slate-500">Hourly forecast progression from Open-Meteo API.</p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast.hourly_24h}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} unit="°C" />
                <Tooltip
                  formatter={(val: any) => [`${val}°C`, 'Temperature']}
                  labelFormatter={(label) => `Time: ${label}`}
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="temperature_c"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#tempGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* --- 7-DAY FORECAST CARDS --- */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">7-Day Weather Forecast</h3>
          <span className="text-xs text-slate-500">Daily high / low & precipitation</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {forecast.daily.map((day, idx) => (
            <div
              key={day.date}
              className={`p-4 rounded-2xl border text-center space-y-2 transition-all ${
                idx === 0
                  ? 'bg-blue-50/60 border-blue-200 shadow-xs'
                  : 'bg-white border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold text-slate-700">{idx === 0 ? 'Today' : day.day_name}</div>
              <div className="text-[11px] text-slate-400">{day.date.slice(5)}</div>
              <div className="text-2xl my-1">
                {day.snow_prob_pct > 30 ? '❄️' : day.rain_prob_pct > 40 ? '🌧️' : '☀️'}
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                {day.temp_max_c}° <span className="text-xs font-medium text-slate-400">/ {day.temp_min_c}°</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 line-clamp-1">
                {day.weather_condition}
              </div>
              {day.snow_prob_pct > 0 ? (
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
                  {Math.round(day.snow_prob_pct)}% snow
                </span>
              ) : day.rain_prob_pct > 0 ? (
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                  {Math.round(day.rain_prob_pct)}% rain
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* --- WEATHER & AIR QUALITY DETAILS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Air Quality Card */}
        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            isDark ? 'glass-card border-slate-700/60' : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Air Quality Index (AQI)</h3>
            <Badge variant={air_quality.aqi <= 50 ? 'emerald' : air_quality.aqi <= 100 ? 'sky' : 'amber'}>
              {air_quality.category}
            </Badge>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-4xl font-black text-cyan-400">
              {air_quality.aqi}
              <span className="text-xs font-medium text-slate-400 ml-1">AQI</span>
            </div>
            <div className={`space-y-1 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <div><strong>PM2.5:</strong> {air_quality.pm25} µg/m³</div>
              <div><strong>PM10:</strong> {air_quality.pm10} µg/m³</div>
            </div>
          </div>

          <p className={`text-xs leading-relaxed p-3 rounded-xl ${isDark ? 'bg-slate-900/60 text-slate-300 border border-slate-800' : 'bg-slate-50 text-slate-600'}`}>
            {air_quality.health_recommendation}
          </p>
        </div>

        {/* Visibility & Atmospheric Details */}
        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            isDark ? 'glass-card border-slate-700/60' : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Current Weather Details</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-900/60 border border-slate-800' : 'bg-slate-50'}`}>
              <span className="text-xs text-slate-400 block">Humidity</span>
              <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{weather.humidity_pct}%</span>
            </div>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-900/60 border border-slate-800' : 'bg-slate-50'}`}>
              <span className="text-xs text-slate-400 block">Wind Speed</span>
              <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{weather.wind_speed_kmh} km/h</span>
            </div>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-900/60 border border-slate-800' : 'bg-slate-50'}`}>
              <span className="text-xs text-slate-400 block">Visibility</span>
              <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {weather.visibility_m >= 1000 ? `${(weather.visibility_m/1000).toFixed(1)} km` : `${weather.visibility_m} m`}
              </span>
            </div>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-900/60 border border-slate-800' : 'bg-slate-50'}`}>
              <span className="text-xs text-slate-400 block">Sunrise / Sunset</span>
              <span className="font-bold text-slate-900">{weather.sunrise || '06:30'} / {weather.sunset || '18:15'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- BEST TIME TO VISIT --- */}
      {destination.seasonal_info && (
        <section className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white space-y-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Best Time to Visit & Seasonal Guide
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Recommended travel windows and seasonal climate breakdown.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Best Months to Visit</div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(destination.seasonal_info.best_months || []).map((m: string) => (
                  <span key={m} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Monsoon / Months to Avoid</div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(destination.seasonal_info.avoid_months || ['None']).map((m: string) => (
                  <span key={m} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">Winter Season Info</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {destination.seasonal_info.winter || 'Crisp winter weather. Light to warm clothing recommended.'}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
