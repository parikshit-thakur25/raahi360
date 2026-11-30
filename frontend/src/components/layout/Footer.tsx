import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#0A1628] text-slate-400 border-t border-slate-800/80 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-400 flex items-center justify-center">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-white tracking-tight">
            Raahi<span className="text-teal-400">360</span>
          </span>
          <span className="text-slate-500 hidden sm:inline">•</span>
          <span className="text-slate-400 hidden sm:inline">Travel Intelligence for India</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400 font-medium">
          <Link to="/explore" className="hover:text-white transition-colors">Explore</Link>
          <Link to="/compare" className="hover:text-white transition-colors">Compare</Link>
          <Link to="/trip-planner" className="hover:text-white transition-colors">Trip Planner</Link>
          <Link to="/map" className="hover:text-white transition-colors">Live Map</Link>
          <Link to="/assistant" className="hover:text-white transition-colors">AI Assistant</Link>
          <a
            href="https://github.com/parikshit-thakur25/raahi360"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GitHub
          </a>
        </div>

        <p className="text-slate-500 text-[11px]">
          © {new Date().getFullYear()} Raahi360. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
