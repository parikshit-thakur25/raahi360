import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Luggage,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { intelligenceApi } from '../services/intelligenceApi';
import { useDestinations } from '../hooks/useDestinations';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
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

  const handlePlanTrip = async () => {
    setLoading(true);
    try {
      const data = await intelligenceApi.planTrip(selectedDest, startDate, duration, profile);
      setTripPlan(data);
    } catch (err) {
      console.error('Trip planning error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-24">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
          <Calendar className="w-3.5 h-3.5" />
          Smart Itinerary Evaluator
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Smart Trip Planner
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl">
          Enter your travel dates and preferences. Raahi360 evaluates upcoming atmospheric forecasts and historical climate suitability for your travel window.
        </p>
      </div>

      {/* Input Controls */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Destination Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Destination
            </label>
            <select
              value={selectedDest}
              onChange={e => setSelectedDest(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Departure Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Trip Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Duration: {duration} Days
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-3"
            />
          </div>

          {/* Travel Profile */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Travel Preference
            </label>
            <select
              value={profile}
              onChange={e => setProfile(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="general">Balanced General Travel</option>
              <option value="snow_seeker">Snow Seeker (Prefer Snowfall)</option>
              <option value="clear_skies">Clear Skies (Sunny & Clear)</option>
              <option value="family">Family & Elderly Friendly</option>
              <option value="adventure">High Himalayan Adventure</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handlePlanTrip} variant="primary" size="lg" className="shadow-md">
            {loading ? 'Evaluating Telemetry...' : 'Analyze Trip Suitability'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* --- EVALUATION RESULTS --- */}
      {tripPlan && (
        <div className="space-y-8 animate-fadeIn">
          {/* Summary Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                  Suitability Assessment
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                  Trip to {tripPlan.destination_name} ({tripPlan.duration_days} Days)
                </h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Overall Score</span>
                  <span className="text-2xl font-black text-teal-300">{tripPlan.overall_trip_score}/100</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-teal-500/20 text-teal-300 font-bold text-xs">
                  {tripPlan.overall_category}
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              <strong>{tripPlan.suitable_days_count} of {tripPlan.total_days_evaluated} planned days</strong> exhibit favourable conditions under your chosen travel profile.
            </p>

            <div className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-800">
              {tripPlan.disclaimer}
            </div>
          </div>

          {/* Day-by-Day Forecast / Climate Matrix */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Day-by-Day Itinerary Outlook</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {tripPlan.daily_itinerary.map((day: any) => (
                <div
                  key={day.date}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{day.day_name}</span>
                    <Badge variant={day.estimated_day_score >= 80 ? 'emerald' : day.estimated_day_score >= 60 ? 'sky' : 'amber'}>
                      Score {day.estimated_day_score}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-400">{day.date}</div>

                  <div className="text-xl font-extrabold text-slate-900">
                    {day.temp_max}° <span className="text-xs font-normal text-slate-400">/ {day.temp_min}°C</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-1">
                    {day.condition}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Rain: {Math.round(day.rain_prob)}%</span>
                    <span>Snow: {Math.round(day.snow_prob)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Packing Recommendations */}
          {tripPlan.packing_recommendations && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Luggage className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Recommended Packing Checklist</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                {tripPlan.packing_recommendations.map((tip: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 p-3 rounded-xl bg-slate-50">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
