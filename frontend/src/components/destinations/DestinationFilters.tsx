import { Filter, X, Sparkles } from 'lucide-react';
import { formatTag } from '../../utils/formatters';

export interface DestinationFiltersProps {
  selectedState: string;
  onSelectState: (state: string) => void;
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  states: string[];
  tags: string[];
  onReset: () => void;
}

export function DestinationFilters({
  selectedState,
  onSelectState,
  selectedTag,
  onSelectTag,
  states,
  tags,
  onReset,
}: DestinationFiltersProps) {
  const hasActiveFilters = Boolean(selectedState || selectedTag);

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
      {/* State Tabs & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onSelectState('')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              !selectedState
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All States ({states.length || 'All'})
          </button>
          {states.map(state => (
            <button
              key={state}
              onClick={() => onSelectState(state === selectedState ? '' : state)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedState === state
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {state}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors ml-auto"
          >
            <X className="w-3.5 h-3.5" />
            Reset filters
          </button>
        )}
      </div>

      {/* Tag Chips */}
      {tags.length > 0 && (
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <Filter className="w-3 h-3 text-slate-400" />
            Filter by Experience:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 10).map(tag => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => onSelectTag(active ? '' : tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    active
                      ? 'bg-teal-500 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-slate-100'
                  }`}
                >
                  {formatTag(tag)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
