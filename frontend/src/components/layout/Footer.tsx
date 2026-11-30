import { Mountain, Compass, ShieldCheck, CloudSun, Sparkles, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#0A1628] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-400 flex items-center justify-center">
                <Mountain className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Raahi<span className="text-blue-400">360</span></span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Know Your Destination Before You Go. AI-powered travel intelligence, live weather, visibility forecasts, and suitability scoring for Himalayan explorers.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Independent & Data-Driven</span>
            </div>
          </div>

          {/* Regional Coverage */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-400" /> Himalayan Regions
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/explore?state=Uttarakhand" className="hover:text-white transition-colors">Uttarakhand (10 Places)</Link></li>
              <li><Link to="/explore?state=Himachal+Pradesh" className="hover:text-white transition-colors">Himachal Pradesh (10 Places)</Link></li>
              <li><Link to="/explore?state=Jammu+%26+Kashmir" className="hover:text-white transition-colors">Jammu & Kashmir (9 Places)</Link></li>
              <li><span className="text-slate-600">Ladakh & Sikkim (Upcoming)</span></li>
            </ul>
          </div>

          {/* Core Features */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-teal-400" /> Platform Modules
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/explore" className="hover:text-white transition-colors">Destination Discovery</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">Himalayan Tri-Comparison</Link></li>
              <li><Link to="/trip-planner" className="hover:text-white transition-colors">Smart Trip Planner</Link></li>
              <li><Link to="/map" className="hover:text-white transition-colors">Live Interactive Map</Link></li>
              <li><Link to="/assistant" className="hover:text-white transition-colors flex items-center gap-1.5">AI Travel Assistant <Sparkles className="w-3 h-3 text-teal-400" /></Link></li>
            </ul>
          </div>

          {/* Transparency & Mission */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-400" /> Intelligence Standard
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Raahi360 separates real observations from machine forecasts and historical patterns. We never present missing data as true readings.
            </p>
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Raahi Score Disclaimer:</span> Travel suitability score is an analytical indicator and not a replacement for local disaster management alerts.
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Raahi360. Built for safe, informed Himalayan explorations.</p>
          <div className="flex gap-6">
            <span>Phase 1 Architecture Foundation</span>
            <span>REST API v0.1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
