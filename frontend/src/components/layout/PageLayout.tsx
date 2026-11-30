import React from 'react';
import { Navbar } from './Navbar';
import { useTheme } from '../../context/ThemeContext';

export function PageLayout({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#080E1A] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      <Navbar />
      <main className="flex-grow pt-18">
        {children}
      </main>
    </div>
  );
}
