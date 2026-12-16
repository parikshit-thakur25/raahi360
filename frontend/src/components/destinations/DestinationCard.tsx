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
      className={`group rounded-xl overflow-hidden transition-all duration-200 flex flex-col h-full border ${
        isDark
          ? 'bg-[#141417] border-zinc-800 hover:border-zinc-700'
          : 'bg-white border-zinc-200/90 hover:border-zinc-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md'
      }`}
    >
      {/* Destination Image */}
      <div className="relative h-52 w-full overflow-hidden bg-zinc-900">
        <img
          src={photo}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== fallbackPhoto) {
              target.src = fallbackPhoto;
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-black/65 backdrop-blur-sm text-white border border-white/10 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-teal-400" />
            {destination.state}
          </span>

          {distance.km > 0 && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-black/65 backdrop-blur-sm text-zinc-100 border border-white/10 flex items-center gap-1">
              <Navigation className="w-3 h-3 text-teal-400" />
              {distance.formatted}
            </span>
          )}
        </div>

        {/* Title over bottom of photo */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-bold text-white tracking-tight">
            {destination.name}
          </h3>
          {destination.region && (
            <p className="text-xs text-zinc-300 font-medium">
              {destination.region}
            </p>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4.5 flex flex-col flex-grow justify-between gap-4">
        <div>
          <p className={`text-sm line-clamp-2 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            {destination.short_description || truncateText(destination.description, 110)}
          </p>

          {/* Tags */}
          {destination.tags && destination.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {destination.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    isDark
                      ? 'bg-zinc-800/80 text-zinc-300 border border-zinc-700/60'
                      : 'bg-zinc-100 text-zinc-700 border border-zinc-200/80'
                  }`}
                >
                  {formatTag(tag)}
                </span>
              ))}
              {destination.tags.length > 3 && (
                <span className="text-[11px] font-medium text-zinc-400 self-center">
                  +{destination.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Live Transit Highway Strip */}
          <div className={`flex items-center gap-2 mt-3 pt-2.5 border-t text-[11px] ${isDark ? 'border-zinc-800' : 'border-zinc-100'}`}>
            <span className={`inline-flex items-center gap-1.5 font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live Telemetry
            </span>
            <span className="text-zinc-400">·</span>
            <span className={`line-clamp-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              {destination.elevation_meters && destination.elevation_meters >= 2000
                ? 'Mountain Pass Transit'
                : 'National Highway Route'}
            </span>
          </div>
        </div>

        {/* Card Footer Action */}
        <div
          className={`pt-3 border-t flex items-center justify-between text-xs ${
            isDark ? 'border-zinc-800' : 'border-zinc-100'
          }`}
        >
          <div className={`flex items-center gap-1.5 font-mono text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            <Navigation className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-700'}`} />
            <span>{distance.km > 0 ? `${distance.formatted} · ${distance.driveTime}` : 'Calculating...'}</span>
          </div>

          <Link
            to={`/destination/${destination.slug}`}
            className={`inline-flex items-center gap-1 font-semibold hover:translate-x-0.5 transition-all ${
              isDark ? 'text-teal-400 hover:text-teal-300' : 'text-teal-700 hover:text-teal-900'
            }`}
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
