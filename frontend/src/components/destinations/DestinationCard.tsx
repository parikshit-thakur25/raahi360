import { Link } from 'react-router-dom';
import { MapPin, Mountain, ArrowRight, Navigation } from 'lucide-react';
import type { Destination } from '../../types/destination';
import { Badge } from '../ui/Badge';
import { formatElevation, formatTag, truncateText } from '../../utils/formatters';
import { useUserLocation } from '../../context/LocationContext';

export function DestinationCard({ destination }: { destination: Destination }) {
  const { getDistanceTo } = useUserLocation();
  const distance = getDistanceTo(destination.latitude, destination.longitude);

  const photo = destination.photos && destination.photos.length > 0
    ? destination.photos[0]
    : `/images/destinations/${destination.slug}.jpg`;

  const fallbackPhoto = destination.photos && destination.photos.length > 1
    ? destination.photos[1]
    : `/images/destinations/${destination.slug}.jpg`;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col h-full">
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
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/85 backdrop-blur-md text-white border border-white/10 shadow-xs flex items-center gap-1">
            <MapPin className="w-3 h-3 text-blue-400" />
            {destination.state}
          </span>

          <div className="flex items-center gap-1.5">
            {distance.km > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-950/85 backdrop-blur-md text-blue-200 border border-blue-400/30 shadow-xs flex items-center gap-1">
                <Navigation className="w-3 h-3 text-blue-400" />
                {distance.formatted}
              </span>
            )}

            {destination.elevation_meters && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/85 backdrop-blur-md text-teal-300 border border-teal-500/20 shadow-xs flex items-center gap-1">
                <Mountain className="w-3 h-3 text-teal-400" />
                {formatElevation(destination.elevation_meters)}
              </span>
            )}
          </div>
        </div>

        {/* Title over bottom of photo */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-bold text-white tracking-tight drop-shadow-sm group-hover:text-blue-300 transition-colors">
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
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {destination.short_description || truncateText(destination.description, 110)}
          </p>

          {/* Tags */}
          {destination.tags && destination.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {destination.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="default" size="sm">
                  {formatTag(tag)}
                </Badge>
              ))}
              {destination.tags.length > 3 && (
                <span className="text-[11px] font-medium text-slate-400 self-center">
                  +{destination.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 font-semibold text-slate-500">
            <Navigation className="w-3.5 h-3.5 text-blue-500" />
            <span>{distance.km > 0 ? `${distance.formatted} • ${distance.driveTime}` : 'Calculating distance...'}</span>
          </div>

          <Link
            to={`/destination/${destination.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 hover:translate-x-0.5 transition-all"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
