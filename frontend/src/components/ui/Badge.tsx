import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'sky' | 'teal' | 'amber' | 'emerald' | 'slate' | 'score-excellent' | 'score-good' | 'score-mixed' | 'score-poor';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export function Badge({ variant = 'default', size = 'sm', className = '', children, ...props }: BadgeProps) {
  const sizeStyles = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs font-semibold',
  }[size];

  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    sky: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    teal: 'bg-teal-50 text-teal-700 border border-teal-200/80',
    amber: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    slate: 'bg-slate-800 text-slate-200',
    'score-excellent': 'bg-emerald-500 text-white font-bold',
    'score-good': 'bg-blue-500 text-white font-bold',
    'score-mixed': 'bg-amber-500 text-white font-bold',
    'score-poor': 'bg-rose-500 text-white font-bold',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
