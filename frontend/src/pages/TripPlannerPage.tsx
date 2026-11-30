import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Luggage,
  Clock,
  ArrowRight,
  MapPin,
  Compass,
  Car,
  ShieldCheck,
  CloudSun,
  Droplets,
  Snowflake,
} from 'lucide-react';
import { intelligenceApi } from '../services/intelligenceApi';
import { useDestinations } from '../hooks/useDestinations';
import { useUserLocation } from '../context/LocationContext';
import { OriginSelector } from '../components/common/OriginSelector';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';

export function TripPlannerPage() {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('dest') || 'manali';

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

  // Auto-load plan on mount or when destination param changes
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header & Starting Point */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-1">
            <Calendar className="w-3.5 h-3.5" />
            Smart Itinerary & Weather Evaluator
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Trip Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Simulate departure dates, analyze highway transit times, and check upcoming weather forecasts across India.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <OriginSelector />
        </div>
      </div>

      {/* Main 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Form & Destination Snapshot (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Controls Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Trip Parameters
              </span>
              {distance && (
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  {distance.formatted}
                </span>
              )}
            </div>

            {/* Destination Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Destination
              </label>
              <select
                value={selectedDest}
                onChange={e => setSelectedDest(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Departure Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Trip Duration */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Duration
                </label>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {duration} Days
                </span>
              </div>
              <div className="flex gap-1.5 mb-2">
                {[2, 3, 5, 7].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                      duration === d
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {d}D
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={duration}
                onChange={e => setDuration(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Travel Preference */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Travel Style Profile
              </label>
              <select
                value={profile}
                onChange={e => setProfile(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full justify-center font-bold text-xs shadow-sm"
              disabled={loading}
            >
              {loading ? 'Evaluating Forecasts...' : 'Recalculate Itinerary'}
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>

          {/* Destination Snapshot Card */}
          {currentDestObj && (
            <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
              <div className="relative h-32 w-full bg-slate-900">
                {currentDestObj.photos?.[0] ? (
                  <img
                    src={currentDestObj.photos[0]}
                    alt={currentDestObj.name}
                    className="w-full h-full object-cover brightness-90"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-blue-900 to-indigo-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block">
                    {currentDestObj.state}
                  </span>
                  <h3 className="text-base font-extrabold">{currentDestObj.name}</h3>
                </div>
              </div>

              <div className="p-3.5 space-y-2.5 text-xs text-slate-600">
                <p className="line-clamp-2 leading-relaxed">
                  {currentDestObj.short_description || currentDestObj.description}
                </p>

                {distance && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-700">
                    <span className="flex items-center gap-1 font-medium text-[11px]">
                      <Car className="w-3.5 h-3.5 text-blue-600" />
                      From {origin.name}:
                    </span>
                    <span className="font-bold text-[11px] text-slate-900">
                      {distance.formatted} ({distance.driveTime})
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Output & Daily Timeline (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {loading && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-32 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </div>
            </div>
          )}

          {!loading && tripPlan && (
            <>
              {/* Trip Summary Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#0A1628] text-white shadow-md space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                        {tripPlan.duration_days}-Day Itinerary Analysis
                      </span>
                      <span className="text-[11px] text-slate-400">• Starting {tripPlan.start_date}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                      {tripPlan.destination_name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-medium">Suitability</span>
                      <span className="text-xl font-black text-sky-300">
                        {tripPlan.overall_trip_score}/100
                      </span>
                    </div>
                    <div className="h-6 w-px bg-slate-700" />
                    <span className="text-xs font-bold text-teal-300">
                      {tripPlan.overall_category}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1 border-t border-slate-800">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                    <strong>{tripPlan.suitable_days_count} of {tripPlan.total_days_evaluated} planned days</strong> favourable
                  </span>
                  {distance && (
                    <span className="flex items-center gap-1 text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                      Highway road distance: ~{distance.formatted} ({distance.driveTime})
                    </span>
                  )}
                </div>
              </div>

              {/* Day-by-Day Forecast Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Day-by-Day Weather & Suitability
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {tripPlan.daily_itinerary?.length} Days Evaluated
                  </span>
                </div>

                <div className={`grid gap-3 ${getGridColsClass(tripPlan.daily_itinerary?.length || 0)}`}>
                  {tripPlan.daily_itinerary.map((day: any) => (
                    <div
                      key={day.date}
                      className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-blue-200 transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{day.day_name}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            day.estimated_day_score >= 80
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : day.estimated_day_score >= 60
                              ? 'bg-sky-50 text-sky-700 border border-sky-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          Score {day.estimated_day_score}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{day.date}</div>

                      <div className="text-lg font-black text-slate-900">
                        {day.temp_max}° <span className="text-xs font-normal text-slate-500">/ {day.temp_min}°C</span>
                      </div>

                      <p className="text-xs text-slate-600 font-medium line-clamp-1">
                        {day.condition}
                      </p>

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Droplets className="w-3 h-3 text-blue-500" />
                          Rain: {Math.round(day.rain_prob)}%
                        </span>
                        <span className="flex items-center gap-1">
                          <Snowflake className="w-3 h-3 text-sky-400" />
                          Snow: {Math.round(day.snow_prob)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lower Section: Packing & Road Advisory Grid (2 Columns) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Packing Checklist */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Luggage className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Recommended Packing Checklist
                    </h4>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    {tripPlan.packing_recommendations?.map((tip: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Road & Advisory Notes */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Car className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Route & Highway Advisory
                    </h4>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="p-2.5 rounded-lg bg-slate-50 space-y-1">
                      <span className="font-semibold text-slate-800 block text-[11px]">
                        Road Transit from {origin.name}:
                      </span>
                      <p className="text-[11px] leading-relaxed">
                        Estimated road distance is {distance?.formatted || 'calculated on departure'} with approximately {distance?.driveTime || 'standard transit'}. Plan daylight driving for mountain passes.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/60 text-amber-900 text-[11px] leading-relaxed">
                      <strong>Seasonal Advisory:</strong> Check local state highway updates (such as BRO snow clearance or landslide advisories) before high-altitude trips.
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
