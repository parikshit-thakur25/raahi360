import React from 'react';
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
    </div>
  );
}
