import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Compass,
  GitCompare,
  Calendar,
  MapPin,
  Sparkles,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const navLinks = [
    { name: 'Explore', path: '/explore', icon: Compass },
    { name: 'Compare', path: '/compare', icon: GitCompare },
    { name: 'Trip Planner', path: '/trip-planner', icon: Calendar },
    { name: 'Live Map', path: '/map', icon: MapPin },
    { name: 'AI Assistant', path: '/assistant', icon: Sparkles },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center text-white transition-colors group-hover:bg-teal-800">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline">
            <span className={`text-lg font-bold tracking-tight ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
              Raahi
            </span>
            <span className={`text-lg font-bold ml-0.5 ${isDark ? 'text-teal-400' : 'text-teal-700'}`}>
              360
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  active
                    ? isDark
                      ? 'text-white bg-zinc-800'
                      : 'text-zinc-900 bg-zinc-200/70'
                    : isDark
                    ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? (isDark ? 'text-teal-400' : 'text-teal-700') : isDark ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Theme Switcher + Explore CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isDark
                ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-800'
                : 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            {isDark ? (
              <>
                <Moon className="w-3.5 h-3.5 text-zinc-300" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-600" />
                <span>Light</span>
              </>
            )}
          </button>

          <Link to="/explore">
            <Button
              variant="primary"
              size="sm"
              className={`font-semibold border-0 rounded-lg ${
                isDark
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              Explore Destinations
            </Button>
          </Link>
        </div>

        {/* Mobile menu button + Theme toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-lg border ${
              isDark
                ? 'bg-zinc-900 text-zinc-200 border-zinc-800'
                : 'bg-white text-zinc-700 border-zinc-200'
            }`}
            aria-label="Toggle theme"
          >
            {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-600" />}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-xl transition-colors ${
              isDark
                ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden px-4 pt-2 pb-6 space-y-1.5 border-b backdrop-blur-2xl ${
            isDark ? 'bg-[#070E1A]/95 border-cyan-500/20' : 'bg-white/95 border-slate-200'
          }`}
        >
          {navLinks.map(link => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-semibold ${
                  active
                    ? isDark
                      ? 'text-cyan-300 bg-cyan-950/40 border border-cyan-500/30'
                      : 'text-blue-700 bg-blue-50'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-800/50'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    active ? (isDark ? 'text-cyan-400' : 'text-blue-600') : isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                />
                {link.name}
              </Link>
            );
          })}
          <div className="pt-2">
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold border ${
                isDark
                  ? 'bg-slate-900/80 border-cyan-500/30 text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-800'
              }`}
            >
              <span>Background Color:</span>
              <span className="flex items-center gap-1.5 text-cyan-400">
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-500" />}
                {isDark ? 'Black' : 'White'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
