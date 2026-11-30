import { useState } from 'react';
import { MapPin, Navigation, ChevronDown, Check } from 'lucide-react';
import { useUserLocation, PRESET_ORIGIN_CITIES, type LocationOrigin } from '../../context/LocationContext';

export function OriginSelector() {
  const { origin, setOrigin, detectGpsLocation, isDetecting } = useUserLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectCity = (city: LocationOrigin) => {
    setOrigin(city);
    setIsOpen(false);
  };

  const handleGps = async () => {
    const success = await detectGpsLocation();
    if (success) {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 font-medium hover:text-white transition-colors"
        >
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <span>From: <strong className="text-white font-semibold">{origin.name}</strong></span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={handleGps}
          disabled={isDetecting}
          title="Detect Current GPS Location"
          className="p-1 px-2 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 font-medium flex items-center gap-1 transition-all"
        >
          <Navigation className={`w-3 h-3 ${isDetecting ? 'animate-spin' : ''}`} />
          <span className="text-[11px] hidden sm:inline">{isDetecting ? 'Locating...' : 'GPS'}</span>
        </button>
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 p-2 space-y-1 text-xs">
            <div className="px-2.5 py-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-800 flex items-center justify-between">
              <span>Select Departure City</span>
              <button
                onClick={handleGps}
                className="text-blue-400 hover:text-blue-300 flex items-center gap-1 normal-case font-medium"
              >
                <Navigation className="w-2.5 h-2.5" /> Detect
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-0.5 pt-1">
              {PRESET_ORIGIN_CITIES.map((city) => {
                const isSelected = origin.name === city.name;
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>{city.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
