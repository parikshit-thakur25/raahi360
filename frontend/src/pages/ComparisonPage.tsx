import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  GitCompare,
  Sparkles,
  Mountain,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { intelligenceApi } from '../services/intelligenceApi';
import { useDestinations } from '../hooks/useDestinations';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { formatElevation } from '../utils/formatters';

const PROFILES = [
  { id: 'general', label: 'Balanced General', icon: '⚖️' },
  { id: 'snow_seeker', label: 'Snow Seeker', icon: '❄️' },
  { id: 'clear_skies', label: 'Clear Skies', icon: '☀️' },
  { id: 'family', label: 'Family Friendly', icon: '👨‍👩‍👧' },
  { id: 'adventure', label: 'High Adventure', icon: '🧗' },
];

export function ComparisonPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSlugs = (searchParams.get('slugs') || 'gulmarg,manali,auli').split(',');

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs.slice(0, 3));
  const [profile, setProfile] = useState<string>('general');
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { destinations: allDestinations } = useDestinations({ limit: 50 });

  const fetchComparison = async (slugs: string[], selectedProfile: string) => {
    if (slugs.length === 0) return;
    setLoading(true);
    try {
      const data = await intelligenceApi.compareDestinations(slugs, selectedProfile);
      setComparisonData(data);
    } catch (err) {
      console.error('Comparison error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparison(selectedSlugs, profile);
    setSearchParams({ slugs: selectedSlugs.join(','), profile });
  }, [selectedSlugs, profile]);

  const toggleSlug = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      if (selectedSlugs.length > 1) {
        setSelectedSlugs(selectedSlugs.filter(s => s !== slug));
      }
    } else {
      if (selectedSlugs.length < 3) {
        setSelectedSlugs([...selectedSlugs, slug]);
      } else {
        setSelectedSlugs([selectedSlugs[1], selectedSlugs[2], slug]);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-24">
      {/* Page Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
          <GitCompare className="w-3.5 h-3.5" />
          Comparative Intelligence
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Tri-Destination Comparison
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl">
          Compare up to three destinations side-by-side across live temperature, weather conditions, fog risk, and Raahi Scores to choose the ideal spot.
        </p>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Select Destinations (Max 3):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {allDestinations.map(dest => {
                const isSelected = selectedSlugs.includes(dest.slug);
                return (
                  <button
                    key={dest.slug}
                    onClick={() => toggleSlug(dest.slug)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {dest.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Profile Switcher */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Travel Style Profile:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PROFILES.map(p => (
              <button
                key={p.id}
                onClick={() => setProfile(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                  profile === p.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* --- COMPARATIVE RECOMMENDATION CARD --- */}
      {comparisonData?.recommendation && (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-slate-900 to-teal-900 text-white shadow-lg space-y-4">
          <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            AI Decision Recommendation
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Best Choice: {comparisonData.recommendation.top_destination} (Raahi Score: {comparisonData.recommendation.score}/100)
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-3xl">
            {comparisonData.recommendation.summary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            {comparisonData.recommendation.reasons.map((r: string, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-300 mt-0.5 shrink-0" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- SIDE BY SIDE COMPARISON MATRIX --- */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {comparisonData?.destinations?.map((item: any) => {
            const { destination, weather, air_quality, raahi_score } = item;
            return (
              <div
                key={destination.slug}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                {/* Header Image & Name */}
                <div>
                  <div className="relative h-44 w-full bg-slate-900">
                    <img
                      src={destination.photo || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80'}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-900/80 text-white backdrop-blur-md">
                        {destination.state}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">{destination.name}</h3>
                        <p className="text-xs text-slate-300">{formatElevation(destination.elevation_meters)}</p>
                      </div>
                      <Badge variant={raahi_score.overall_score >= 80 ? 'score-excellent' : 'score-good'}>
                        Score {raahi_score.overall_score}
                      </Badge>
                    </div>
                  </div>

                  {/* Telemetry Metric Rows */}
                  <div className="p-5 space-y-4 text-sm divide-y divide-slate-100">
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500 text-xs">Live Temperature</span>
                      <span className="font-extrabold text-slate-900 text-base">{weather.temperature_c}°C</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-slate-500 text-xs">Weather Condition</span>
                      <span className="font-semibold text-slate-800 text-xs">{weather.weather_condition}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-slate-500 text-xs">Snow Probability</span>
                      <span className="font-semibold text-teal-600 text-xs">{Math.round(weather.snow_probability_pct)}%</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-slate-500 text-xs">Visibility & Fog</span>
                      <span className="font-semibold text-slate-800 text-xs">{weather.fog_condition}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-slate-500 text-xs">Air Quality (AQI)</span>
                      <span className="font-semibold text-slate-800 text-xs">AQI {air_quality.aqi} ({air_quality.category})</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-slate-500 text-xs">Suitability Category</span>
                      <span className="font-bold text-blue-600 text-xs">{raahi_score.category}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-4 bg-slate-50 border-t border-slate-100">
                  <Link to={`/destination/${destination.slug}`}>
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Full Intelligence Page
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
