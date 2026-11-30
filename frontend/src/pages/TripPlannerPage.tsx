import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Luggage,
  Clock,
  ArrowRight,
  MapPin,
  Car,
  ShieldCheck,
  Droplets,
  Snowflake,
  Sun,
  Plus,
  Minus,
} from 'lucide-react';
import { intelligenceApi } from '../services/intelligenceApi';
import { useDestinations } from '../hooks/useDestinations';
import { useUserLocation } from '../context/LocationContext';
import { useTheme } from '../context/ThemeContext';
import { OriginSelector } from '../components/common/OriginSelector';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export function TripPlannerPage() {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('dest') || 'manali';
  const { theme } = useTheme();

  const [selectedDest, setSelectedDest] = useState(initialDest);
  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [duration, setDuration] = useState(3);
  const [profile, setProfile] = useState('general');

  const [tripPlan, setTripPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const { destinations } = useDestinations({ limit: 50 });
  const { origin, getDistanceTo } = useUserLocation();

  // Find the currently selected destination object
  const currentDestObj = destinations.find(d => d.slug === selectedDest);
  const distance = currentDestObj
    ? getDistanceTo(currentDestObj.latitude, currentDestObj.longitude)
    : null;

  const handlePlanTrip = async (dest = selectedDest, date = startDate, days = duration, prof = profile) => {
    setLoading(true);
    try {
      const data = await intelligenceApi.planTrip(dest, date, days, prof);
      setTripPlan(data);
    } catch (err) {
      console.error('Trip planning error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-load plan on mount or when destination changes
  useEffect(() => {
    handlePlanTrip(selectedDest, startDate, duration, profile);
  }, [selectedDest]);

  // Dynamic grid class based on duration to avoid empty holes
  const getGridColsClass = (daysCount: number) => {
    if (daysCount <= 2) return 'grid-cols-1 sm:grid-cols-2';
    if (daysCount === 3) return 'grid-cols-1 sm:grid-cols-3';
    if (daysCount <= 4) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    if (daysCount <= 6) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
  };

  const isDark = theme === 'dark';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      {/* Top Header & Starting Point */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 mb-1">
            <Calendar className="w-3 h-3 text-blue-400" />
            Smart Itinerary Evaluator
          </div>
          <h1
            className={`text-2xl sm:text-3xl font-black tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Trip Planner
          </h1>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Configure your destination and dates. Raahi360 evaluates upcoming forecasts and real highway transit times.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <OriginSelector />
        </div>
      </div>

      {/* Main 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Input Form & Destination Snapshot (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Controls Card */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border shadow-sm space-y-4 transition-colors ${
              isDark
                ? 'bg-[#0E182A] border-slate-800/90 text-white'
                : 'bg-white border-slate-200/90 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Trip Parameters
              </span>
              {distance && (
                <span className="text-[11px] font-bold text-sky-400 bg-sky-950/60 border border-sky-800/60 px-2 py-0.5 rounded-md">
                  📍 {distance.formatted}
                </span>
              )}
            </div>

            {/* Destination Selector */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-300">
                Destination
              </label>
              <select
                value={selectedDest}
                onChange={e => setSelectedDest(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isDark
                    ? 'bg-slate-900 border border-slate-700 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {destinations.map(d => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.state})
                  </option>
                ))}
              </select>
            </div>

            {/* Departure Date */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-300">
                Departure Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isDark
                    ? 'bg-slate-900 border border-slate-700 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              />
            </div>

            {/* Trip Duration - Direct User Input Stepper (NO horizontal line slider) */}
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-300">
                Trip Duration (Days)
              </label>

              {/* Stepper Input with - and + buttons */}
              <div className="flex items-center gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setDuration(Math.max(1, duration - 1))}
                  className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-sm transition-all ${
                    isDark
                      ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                  }`}
                  aria-label="Decrease days"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <div className="relative flex-1">
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={duration}
                    onChange={e => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val)) {
                        setDuration(Math.min(14, Math.max(1, val)));
                      }
                    }}
                    className={`w-full text-center py-1.5 text-sm font-extrabold rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDark
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <span className="absolute right-3 top-2 text-[10px] font-bold text-slate-400 pointer-events-none">
                    DAYS
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDuration(Math.min(14, duration + 1))}
                  className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-sm transition-all ${
                    isDark
                      ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                  }`}
                  aria-label="Increase days"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Quick Days Selector Pills */}
              <div className="grid grid-cols-6 gap-1">
                {[1, 2, 3, 4, 5, 7].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`py-1 rounded-lg text-[11px] font-extrabold transition-all ${
                      duration === d
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isDark
                        ? 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {d}D
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Preference */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-300">
                Travel Style Profile
              </label>
              <select
                value={profile}
                onChange={e => setProfile(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isDark
                    ? 'bg-slate-900 border border-slate-700 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                <option value="general">Balanced General Travel</option>
                <option value="snow_seeker">Snow Seeker (Prefer Snowfall)</option>
                <option value="clear_skies">Clear Skies (Sunny & Clear)</option>
                <option value="family">Family & Elderly Friendly</option>
                <option value="adventure">Adventure & Trekking</option>
              </select>
            </div>

            {/* Submit Button */}
            <Button
              onClick={() => handlePlanTrip(selectedDest, startDate, duration, profile)}
              variant="primary"
              size="md"
              className="w-full justify-center font-bold text-xs shadow-md bg-blue-600 hover:bg-blue-500"
              disabled={loading}
            >
              {loading ? 'Evaluating Forecasts...' : 'Check Trip Suitability'}
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>

          {/* Destination Snapshot Card */}
          {currentDestObj && (
            <div
              className={`rounded-2xl border overflow-hidden shadow-xs ${
                isDark ? 'bg-[#0E182A] border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="relative h-28 w-full bg-slate-900">
                {currentDestObj.photos?.[0] ? (
                  <img
                    src={currentDestObj.photos[0]}
                    alt={currentDestObj.name}
                    className="w-full h-full object-cover brightness-90"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-blue-900 to-indigo-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />
                <div className="absolute bottom-2 left-3 right-3 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block">
                    {currentDestObj.state}
                  </span>
                  <h3 className="text-base font-black">{currentDestObj.name}</h3>
                </div>
              </div>

              <div className="p-3 space-y-2 text-xs">
                <p className={`line-clamp-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {currentDestObj.short_description || currentDestObj.description}
                </p>

                {distance && (
                  <div
                    className={`pt-2 border-t flex items-center justify-between ${
                      isDark ? 'border-slate-800 text-slate-300' : 'border-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-1 font-medium text-[11px]">
                      <Car className="w-3.5 h-3.5 text-blue-400" />
                      From {origin.name}:
                    </span>
                    <span className="font-bold text-[11px] text-blue-400">
                      {distance.formatted} ({distance.driveTime})
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Output & Daily Timeline (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {loading && (
            <div
              className={`p-6 rounded-2xl border space-y-3 ${
                isDark ? 'bg-[#0E182A] border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Skeleton className="h-20 w-full rounded-xl" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
              </div>
            </div>
          )}

          {!loading && tripPlan && (
            <>
              {/* Trip Summary Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-950 via-[#0A1628] to-slate-900 text-white border border-blue-900/40 shadow-lg space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-sky-400 uppercase tracking-wider bg-blue-500/20 px-2 py-0.5 rounded">
                        {tripPlan.duration_days}-Day Itinerary Analysis
                      </span>
                      <span className="text-[11px] text-slate-300">• Starting {tripPlan.start_date}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1 text-white">
                      Trip to {tripPlan.destination_name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center bg-slate-900/90 px-3.5 py-1.5 rounded-xl border border-blue-800/50">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-medium">Suitability</span>
                      <span className="text-xl font-black text-emerald-400">
                        {tripPlan.overall_trip_score}/100
                      </span>
                    </div>
                    <div className="h-6 w-px bg-slate-700" />
                    <span className="text-xs font-bold text-teal-300">
                      {tripPlan.overall_category}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1 border-t border-slate-800/80">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <strong>{tripPlan.suitable_days_count} of {tripPlan.total_days_evaluated} planned days</strong> favourable
                  </span>
                  {distance && (
                    <span className="flex items-center gap-1 text-sky-300">
                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                      Highway road distance: ~{distance.formatted} ({distance.driveTime})
                    </span>
                  )}
                </div>
              </div>

              {/* Day-by-Day Forecast Grid */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-800'
                    }`}
                  >
                    Day-by-Day Weather & Suitability
                  </h3>
                  <span className="text-[11px] font-semibold text-blue-400">
                    {tripPlan.daily_itinerary?.length} Days Evaluated
                  </span>
                </div>

                <div className={`grid gap-2.5 ${getGridColsClass(tripPlan.daily_itinerary?.length || 0)}`}>
                  {tripPlan.daily_itinerary.map((day: any) => (
                    <div
                      key={day.date}
                      className={`p-3.5 rounded-xl border shadow-xs transition-all space-y-2 ${
                        isDark
                          ? 'bg-[#0E182A] border-slate-800 hover:border-blue-600'
                          : 'bg-white border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-black ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {day.day_name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                            day.estimated_day_score >= 80
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : day.estimated_day_score >= 60
                              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          }`}
                        >
                          Score {day.estimated_day_score}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{day.date}</div>

                      <div
                        className={`text-base font-black ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {day.temp_max}°{' '}
                        <span className="text-xs font-normal text-slate-400">/ {day.temp_min}°C</span>
                      </div>

                      <p
                        className={`text-xs font-medium line-clamp-1 ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {day.condition}
                      </p>

                      <div
                        className={`pt-1.5 border-t grid grid-cols-2 gap-2 text-[10px] ${
                          isDark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                        }`}
                      >
                        <span className="flex items-center gap-1 font-semibold text-blue-400">
                          <Droplets className="w-3 h-3" />
                          Rain: {Math.round(day.rain_prob)}%
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-sky-400">
                          <Snowflake className="w-3 h-3" />
                          Snow: {Math.round(day.snow_prob)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lower Section: Packing & Road Advisory Grid (2 Columns) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Packing Checklist */}
                <div
                  className={`p-3.5 rounded-2xl border shadow-xs space-y-2.5 ${
                    isDark ? 'bg-[#0E182A] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Luggage className="w-3.5 h-3.5 text-blue-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                      Packing Checklist
                    </h4>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {tripPlan.packing_recommendations?.map((tip: string, i: number) => (
                      <div
                        key={i}
                        className={`flex items-start gap-2 p-2 rounded-lg ${
                          isDark ? 'bg-slate-900/80 text-slate-200' : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Road & Advisory Notes */}
                <div
                  className={`p-3.5 rounded-2xl border shadow-xs space-y-2.5 ${
                    isDark ? 'bg-[#0E182A] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-blue-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                      Highway & Mountain Advisory
                    </h4>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div
                      className={`p-2.5 rounded-lg space-y-1 ${
                        isDark ? 'bg-slate-900/80 text-slate-300' : 'bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span className="font-bold block text-[11px] text-blue-400">
                        Road Transit from {origin.name}:
                      </span>
                      <p className="text-[11px] leading-relaxed">
                        Estimated road distance is {distance?.formatted || 'calculated on departure'} with approximately {distance?.driveTime || 'standard transit'}. Plan daylight transit for mountain corridors.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] leading-relaxed">
                      <strong>Seasonal Advisory:</strong> Check local state highway updates (such as BRO snow clearance or monsoon road status) before mountain travel.
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
