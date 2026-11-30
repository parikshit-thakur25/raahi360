import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, Navigation } from 'lucide-react';
import type { Destination } from '../../types/destination';
import { Badge } from '../ui/Badge';
import { formatTag, truncateText } from '../../utils/formatters';
import { useUserLocation } from '../../context/LocationContext';
import { useTheme } from '../../context/ThemeContext';

export function DestinationCard({ destination }: { destination: Destination }) {
  const { getDistanceTo } = useUserLocation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const distance = getDistanceTo(destination.latitude, destination.longitude);

  const photo = destination.photos && destination.photos.length > 0
    ? destination.photos[0]
    : `/images/destinations/${destination.slug}.jpg`;

  const fallbackPhoto = destination.photos && destination.photos.length > 1
    ? destination.photos[1]
    : `/images/destinations/${destination.slug}.jpg`;

  return (
    <div
      className={`group rounded-2xl overflow-hidden transition-all duration-300 flex flex-col h-full border ${
        isDark
          ? 'glass-card hover:border-cyan-400/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.18)]'
          : 'bg-white border-slate-200/90 shadow-xs hover:shadow-xl hover:border-blue-300'
      }`}
    >
      {/* Destination Image */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-900">
        <img
          src={photo}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== fallbackPhoto) {
              target.src = fallbackPhoto;
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 backdrop-blur-md text-white border border-white/15 shadow-xs flex items-center gap-1">
            <MapPin className="w-3 h-3 text-cyan-400" />
            {destination.state}
          </span>

          {distance.km > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-950/85 backdrop-blur-md text-cyan-300 border border-cyan-400/40 shadow-[0_0_10px_rgba(6,182,212,0.2)] flex items-center gap-1">
              <Navigation className="w-3 h-3 text-cyan-400" />
              {distance.formatted}
            </span>
          )}
        </div>

        {/* Title over bottom of photo */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-black text-white tracking-tight drop-shadow-sm group-hover:text-cyan-300 transition-colors">
            {destination.name}
          </h3>
          {destination.region && (
            <p className="text-xs text-slate-300 font-medium">
              {destination.region}
            </p>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4.5 flex flex-col flex-grow justify-between gap-4">
        <div>
          <p className={`text-sm line-clamp-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {destination.short_description || truncateText(destination.description, 110)}
          </p>

          {/* Tags */}
          {destination.tags && destination.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {destination.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    isDark
                      ? 'bg-slate-800/80 text-cyan-300 border border-slate-700/60'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {formatTag(tag)}
                </span>
              ))}
              {destination.tags.length > 3 && (
                <span className="text-[11px] font-medium text-slate-400 self-center">
                  +{destination.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Live Transit Highway Strip */}
          <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Road Telemetry
            </span>
            <span className="text-slate-400">•</span>
            <span className={`line-clamp-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {destination.elevation_meters && destination.elevation_meters >= 2000
                ? 'Mountain Pass Transit'
                : 'National Highway Route'}
            </span>
          </div>
        </div>

        {/* Card Footer Action */}
        <div
          className={`pt-3 border-t flex items-center justify-between text-xs ${
            isDark ? 'border-slate-800/80' : 'border-slate-100'
          }`}
        >
          <div className={`flex items-center gap-1 font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            <span>{distance.km > 0 ? `${distance.formatted} • ${distance.driveTime}` : 'Calculating distance...'}</span>
          </div>

          <Link
            to={`/destination/${destination.slug}`}
            className="inline-flex items-center gap-1 font-bold text-cyan-400 hover:text-cyan-300 hover:translate-x-0.5 transition-all"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
