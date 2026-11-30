import React from 'react';
import { Navbar } from './Navbar';
import { useTheme } from '../../context/ThemeContext';

export function PageLayout({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen relative flex flex-col transition-colors duration-300 ${
        isDark ? 'bg-[#060B14] text-slate-100' : 'bg-[#F0F4F8] text-slate-900'
      }`}
    >
      {/* --- LIVE AMBIENT NEON & GLASSY BACKGROUND LAYER --- */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Subtle Cyber Grid */}
        <div className="absolute inset-0 cyber-grid opacity-75" />

        {isDark ? (
          <>
            {/* Top-Left Ambient Neon Cyan Orb */}
            <div
              className="absolute -top-32 -left-32 w-96 sm:w-[500px] h-96 sm:h-[500px] rounded-full blur-[120px] opacity-25 animate-neon-orb-1"
              style={{
                background: 'radial-gradient(circle, #06B6D4 0%, #3B82F6 45%, transparent 75%)',
              }}
            />

            {/* Top-Right Ambient Electric Purple/Violet Orb */}
            <div
              className="absolute -top-24 -right-24 w-80 sm:w-[450px] h-80 sm:h-[450px] rounded-full blur-[130px] opacity-20 animate-neon-orb-2"
              style={{
                background: 'radial-gradient(circle, #8B5CF6 0%, #6366F1 50%, transparent 75%)',
              }}
            />

            {/* Center/Bottom Ambient Sky Blue Deep Glow */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[400px] rounded-full blur-[150px] opacity-15"
              style={{
                background: 'radial-gradient(ellipse, #38BDF8 0%, #1D4ED8 50%, transparent 80%)',
              }}
            />

            {/* Bottom-Right Subtle Emerald Accent Glow */}
            <div
              className="absolute -bottom-40 -right-20 w-96 h-96 rounded-full blur-[140px] opacity-15 animate-neon-orb-1"
              style={{
                background: 'radial-gradient(circle, #10B981 0%, #06B6D4 50%, transparent 80%)',
              }}
            />
          </>
        ) : (
          <>
            {/* Light Mode Soft Pastel Gradient Washes */}
            <div
              className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-[100px] opacity-40"
              style={{
                background: 'radial-gradient(circle, #BAE6FD 0%, #E0E7FF 60%, transparent 80%)',
              }}
            />
            <div
              className="absolute top-1/3 -right-24 w-96 h-96 rounded-full blur-[110px] opacity-35"
              style={{
                background: 'radial-gradient(circle, #DDD6FE 0%, #C7D2FE 60%, transparent 80%)',
              }}
            />
          </>
        )}
      </div>

      {/* --- TOP NAVBAR --- */}
      <Navbar />

      {/* --- MAIN CONTENT (Z-10 ON TOP OF LIVE NEON LAYER) --- */}
      <main className="relative z-10 flex-grow pt-18">
        {children}
      </main>
    </div>
  );
}
