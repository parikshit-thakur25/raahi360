import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mountain, Compass, GitCompare, Calendar, MapPin, Sparkles, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Explore', path: '/explore', icon: Compass },
    { name: 'Compare', path: '/compare', icon: GitCompare },
    { name: 'Trip Planner', path: '/trip-planner', icon: Calendar },
    { name: 'Live Map', path: '/map', icon: MapPin },
    { name: 'AI Assistant', path: '/assistant', icon: Sparkles, badge: 'AI' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A1628]/95 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
            <Mountain className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold text-white tracking-tight">Raahi</span>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">360</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider hidden sm:block">Travel Intelligence</p>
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
                className={`relative px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-200 ${
                  active
                    ? 'text-white bg-slate-800/90 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                {link.name}
                {link.badge && (
                  <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-md bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 uppercase">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* CTA on desktop */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/explore">
            <Button variant="primary" size="sm" className="shadow-xs font-semibold">
              Explore Destinations
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0A1628] border-b border-slate-800 px-4 pt-2 pb-6 space-y-1.5">
          {navLinks.map(link => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium ${
                  active ? 'text-white bg-slate-800' : 'text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                {link.name}
                {link.badge && (
                  <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded bg-teal-400 text-slate-950">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <div className="pt-3">
            <Link to="/explore" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" className="w-full justify-center">
                Explore Destinations
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
