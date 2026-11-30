import { Search, X } from 'lucide-react';

export interface DestinationSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function DestinationSearch({
  value,
  onChange,
  placeholder = 'Search destinations, regions, hill stations...',
}: DestinationSearchProps) {
  return (
    <div className="relative w-full">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
        <Search className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white text-slate-900 border border-slate-200/90 rounded-2xl pl-11 pr-10 py-3 text-sm shadow-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
