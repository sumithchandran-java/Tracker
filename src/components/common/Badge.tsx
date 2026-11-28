import React from 'react';
import { TrackType } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'orange' | 'cyan' | 'track';
  track?: TrackType;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  track,
  size = 'md',
  className = ''
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  let colorClasses = 'bg-slate-800 text-slate-300 border border-slate-700/60';

  if (track) {
    switch (track) {
      case 'dsa':
        colorClasses = 'bg-blue-500/10 text-blue-400 border border-blue-500/30';
        break;
      case 'aptitude':
        colorClasses = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
        break;
      case 'ai':
        colorClasses = 'bg-purple-500/10 text-purple-400 border border-purple-500/30';
        break;
      case 'gate':
        colorClasses = 'bg-orange-500/10 text-orange-400 border border-orange-500/30';
        break;
      case 'english':
        colorClasses = 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30';
        break;
      case 'projects':
        colorClasses = 'bg-pink-500/10 text-pink-400 border border-pink-500/30';
        break;
    }
  } else {
    switch (variant) {
      case 'success':
        colorClasses = 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
        break;
      case 'warning':
        colorClasses = 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
        break;
      case 'danger':
        colorClasses = 'bg-rose-500/15 text-rose-300 border border-rose-500/30';
        break;
      case 'info':
        colorClasses = 'bg-blue-500/15 text-blue-300 border border-blue-500/30';
        break;
      case 'purple':
        colorClasses = 'bg-purple-500/15 text-purple-300 border border-purple-500/30';
        break;
      case 'orange':
        colorClasses = 'bg-orange-500/15 text-orange-300 border border-orange-500/30';
        break;
      case 'cyan':
        colorClasses = 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30';
        break;
    }
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${sizeClasses} ${colorClasses} ${className}`}>
      {children}
    </span>
  );
};
