import { Mountain, Compass, ShieldCheck, CloudSun, Sparkles, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#0A1628] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-400 flex items-center justify-center">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Raahi<span className="text-blue-400">360</span></span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Know Your Destination Before You Go. AI-powered travel intelligence, live weather telemetry, visibility forecasts, and suitability scoring across India.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Real-time Atmospheric Telemetry</span>
            </div>
          </div>

          {/* Regional Coverage */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-400" /> Explore Regions
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
              <li><Link to="/explore?state=Uttarakhand" className="hover:text-white transition-colors">Uttarakhand</Link></li>
              <li><Link to="/explore?state=Himachal+Pradesh" className="hover:text-white transition-colors">Himachal Pradesh</Link></li>
              <li><Link to="/explore?state=Jammu+%26+Kashmir" className="hover:text-white transition-colors">Jammu & Kashmir</Link></li>
              <li><Link to="/explore?state=Rajasthan" className="hover:text-white transition-colors">Rajasthan</Link></li>
              <li><Link to="/explore?state=Kerala" className="hover:text-white transition-colors">Kerala & South India</Link></li>
              <li><Link to="/explore?state=Goa" className="hover:text-white transition-colors">Goa & Western Coast</Link></li>
            </ul>
          </div>

          {/* Core Features */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-teal-400" /> Intelligence Features
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
              <li><Link to="/explore" className="hover:text-white transition-colors">Destination Discovery</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">Tri-Destination Comparison</Link></li>
              <li><Link to="/trip-planner" className="hover:text-white transition-colors">Smart Trip Planner</Link></li>
              <li><Link to="/map" className="hover:text-white transition-colors">Interactive Weather Map</Link></li>
              <li><Link to="/assistant" className="hover:text-white transition-colors flex items-center gap-1">AI Travel Assistant <Sparkles className="w-3 h-3 text-teal-400" /></Link></li>
            </ul>
          </div>

          {/* Transparency & Disclaimer */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-400" /> Raahi Score™
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              The Raahi Score (0–100) calculates composite destination suitability based on temperature, fog, precipitation, and air quality for your travel preferences.
            </p>
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-400 leading-relaxed">
              <span className="font-semibold text-slate-200">Note:</span> Suitability indicator for planning purposes. Always check official weather warnings before journeying.
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 Raahi360. All rights reserved. Travel intelligence for India.</p>
          <div className="flex gap-4">
            <Link to="/explore" className="hover:text-slate-400 transition-colors">Destinations</Link>
            <Link to="/map" className="hover:text-slate-400 transition-colors">Live Map</Link>
            <Link to="/assistant" className="hover:text-slate-400 transition-colors">Assistant</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
