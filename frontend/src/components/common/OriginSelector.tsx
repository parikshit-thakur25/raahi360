import { useState } from 'react';
import { MapPin, Navigation, ChevronDown, Check } from 'lucide-react';
import { useUserLocation, PRESET_ORIGIN_CITIES, type LocationOrigin } from '../../context/LocationContext';
import { useTheme } from '../../context/ThemeContext';

export function OriginSelector() {
  const { origin, setOrigin, detectGpsLocation, isDetecting } = useUserLocation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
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
      <div
        className={`flex items-center gap-1.5 p-1 rounded-xl text-xs border transition-all ${
          isDark
            ? 'bg-slate-900/80 hover:bg-slate-800 border-cyan-500/30 text-slate-200'
            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-xs'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition-colors"
        >
          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            From: <strong className={isDark ? 'text-white font-bold' : 'text-slate-900 font-bold'}>{origin.name}</strong>
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={handleGps}
          disabled={isDetecting}
          title="Detect Current GPS Location"
          className={`p-1 px-2 rounded-lg font-bold flex items-center gap-1 transition-all ${
            isDark
              ? 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300'
              : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
          }`}
        >
          <Navigation className={`w-3 h-3 ${isDetecting ? 'animate-spin' : ''}`} />
          <span className="text-[11px] hidden sm:inline">{isDetecting ? 'Locating...' : 'GPS'}</span>
        </button>
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div
            className={`absolute left-0 mt-2 w-60 rounded-2xl border shadow-2xl z-50 p-2 space-y-1 text-xs ${
              isDark
                ? 'bg-[#0E182A] border-cyan-500/30 text-white'
                : 'bg-white border-slate-200 text-slate-900 shadow-xl'
            }`}
          >
            <div
              className={`px-2.5 py-1.5 font-bold uppercase tracking-wider text-[10px] border-b flex items-center justify-between ${
                isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'
              }`}
            >
              <span>Choose Starting City</span>
              <button
                type="button"
                onClick={handleGps}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px] font-bold"
              >
                <Navigation className="w-2.5 h-2.5" />
                Live GPS
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-0.5 pt-1">
              {PRESET_ORIGIN_CITIES.map(city => {
                const isSelected = origin.name === city.name && !origin.isGps;
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-400 font-bold'
                        : isDark
                        ? 'hover:bg-slate-800/80 text-slate-300 hover:text-white'
                        : 'hover:bg-slate-100 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <span>{city.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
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
