import type { Destination } from '../../types/destination';
import { DestinationCard } from './DestinationCard';
import { Skeleton } from '../ui/Skeleton';
import { Compass } from 'lucide-react';

export interface DestinationGridProps {
  destinations: Destination[];
  loading?: boolean;
}

export function DestinationGrid({ destinations, loading = false }: DestinationGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (destinations.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
          <Compass className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800">No destinations match your criteria</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          Try clearing your search query or selecting a different Himalayan state or interest tag.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {destinations.map(destination => (
        <DestinationCard key={destination.id} destination={destination} />
      ))}
    </div>
  );
}
