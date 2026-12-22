import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useTheme } from '../../context/ThemeContext';

export function PageLayout({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen relative flex flex-col transition-colors duration-200 ${
        isDark ? 'bg-[#09090B] text-zinc-100' : 'bg-[#FAF9F6] text-zinc-900'
      }`}
    >
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 flex-grow pt-16">
        {children}
      </main>

      {/* Editorial Footer */}
      <footer
        className={`relative z-10 border-t mt-12 ${
          isDark ? 'border-zinc-800 bg-[#0B0B0E] text-zinc-400' : 'border-zinc-200 bg-white/70 text-zinc-600'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <span className={isDark ? 'text-zinc-100' : 'text-zinc-900'}>Raahi360</span>
              <span className="text-zinc-400">·</span>
              <span className={isDark ? 'text-teal-400' : 'text-teal-700'}>India Travel &amp; Highway Telemetry</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Live weather, elevation-downscaled temperatures, visibility &amp; air quality powered by{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-teal-600 dark:hover:text-teal-400"
              >
                Open-Meteo High-Resolution APIs
              </a>
              . No personal location data is stored on our servers.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
            <Link to="/explore" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Explore
            </Link>
            <Link to="/compare" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Compare
            </Link>
            <Link to="/trip-planner" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Trip Planner
            </Link>
            <Link to="/map" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Live Map
            </Link>
            <Link to="/#methodology" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Methodology
            </Link>
            <a
              href="https://github.com/parikshit-thakur25/raahi360"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
