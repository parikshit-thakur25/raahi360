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
    { name: 'AI Assistant', path: '/assistant', icon: Sparkles, badge: 'AI' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_22px_rgba(6,182,212,0.6)] transition-all">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline">
            <span className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Raahi
            </span>
            <span className="text-xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent ml-0.5">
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
                className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 ${
                  active
                    ? isDark
                      ? 'text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                      : 'text-blue-700 bg-blue-50 border border-blue-200 shadow-xs'
                    : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? (isDark ? 'text-cyan-400' : 'text-blue-600') : isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                />
                {link.name}
                {link.badge && (
                  <span className="ml-1 px-1.5 py-0.2 text-[10px] font-black rounded-md bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 uppercase shadow-[0_0_8px_rgba(6,182,212,0.4)]">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Background Color Switcher + Explore CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Black / White Background Color Switcher with Glassy Border */}
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch Background Color (Current: ${isDark ? 'Black' : 'White'})`}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200 backdrop-blur-md shadow-xs ${
              isDark
                ? 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.12)]'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            {isDark ? (
              <>
                <Moon className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-200 font-bold">Black</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-slate-800 font-bold">White</span>
              </>
            )}
          </button>

          <Link to="/explore">
            <Button
              variant="primary"
              size="sm"
              className="font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-0"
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
            className={`p-2 rounded-xl border backdrop-blur-md ${
              isDark
                ? 'bg-slate-900/80 text-cyan-400 border-cyan-500/30'
                : 'bg-white text-slate-800 border-slate-200'
            }`}
            aria-label="Toggle theme"
          >
            {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-500" />}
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
