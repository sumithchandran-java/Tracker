import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  colorClass?: string;
  heightClass?: string;
  showLabel?: boolean;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  colorClass = 'bg-blue-500',
  heightClass = 'h-2',
  showLabel = false,
  label
}) => {
  const normalized = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-medium">
          <span>{label}</span>
          <span className="text-slate-300 font-semibold">{Math.round(normalized)}%</span>
        </div>
      )}
      <div className={`w-full bg-slate-800 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className={`${colorClass} ${heightClass} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${normalized}%` }}
        />
      </div>
    </div>
  );
};
