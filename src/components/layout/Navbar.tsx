import React from 'react';
import { useData } from '../../hooks/useData';
import { Flame, Clock, Plus, Sun, Moon } from 'lucide-react';

interface NavbarProps {
  onOpenTimer: () => void;
  onOpenQuickAdd: () => void;
  onOpenDailyReview: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenTimer,
  onOpenQuickAdd,
  onOpenDailyReview
}) => {
  const { currentDay, streak, settings, updateSettings, stats } = useData();
  const daysRemaining = Math.max(0, settings.targetDays - currentDay);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md pt-safe">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Logo & Tagline */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-md shadow-blue-500/20">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
              <path d="M12 2L2 22l10-4 10 4L12 2z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white">PrepPilot</span>
              <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Day {currentDay} of {settings.targetDays}
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-400 font-medium">
              30 Days. Consistent Preparation. Career Ready.
            </p>
          </div>
        </div>

        {/* Center / Stats Pill (Desktop) */}
        <div className="hidden lg:flex items-center gap-4 bg-slate-900/60 border border-slate-800 rounded-full px-4 py-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Readiness:</span>
            <span className="font-bold text-blue-400">{stats.readinessScore}%</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Study Time:</span>
            <span className="font-semibold text-emerald-400">{stats.totalStudyHours}h</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Remaining:</span>
            <span className="font-semibold text-slate-200">{daysRemaining} days</span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Streak indicator */}
          <div
            title={`Current Streak: ${streak.current} days (Longest: ${streak.longest})`}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-default transition-colors ${
              streak.isTodayCompleted
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Flame size={16} className={streak.current > 0 ? 'text-amber-400 fill-amber-400' : 'text-slate-500'} />
            <span>{streak.current}d</span>
          </div>

          {/* Focus Timer Button */}
          <button
            onClick={onOpenTimer}
            title="Open Focus Timer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium transition-colors"
          >
            <Clock size={15} className="text-purple-400" />
            <span className="hidden sm:inline">Focus Timer</span>
          </button>

          {/* Daily Review Quick Button */}
          <button
            onClick={onOpenDailyReview}
            title="Daily Reflection Review"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium transition-colors"
          >
            <span>Review</span>
          </button>

          {/* Quick Add Button */}
          <button
            onClick={onOpenQuickAdd}
            title="Quick Add Problem, Topic or Note"
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-sm shadow-blue-600/30 transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={18} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title="Toggle Light/Dark Theme"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors"
          >
            {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
};
