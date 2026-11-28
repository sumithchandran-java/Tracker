import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface RoadmapViewProps {
  onNavigateToDay: (day: number) => void;
  onOpenWeeklyReview?: (week: number) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  onNavigateToDay,
  onOpenWeeklyReview
}) => {
  const { tasks, currentDay, updateTask } = useData();
  const [selectedWeek, setSelectedWeek] = useState<number>(0); // 0 = all, 1, 2, 3, 4
  const [inspectedDay, setInspectedDay] = useState<number | null>(null);

  // Group tasks by day (1-30)
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  const getDayStatus = (dayNum: number) => {
    const dayTasks = tasks.filter(t => t.dayNumber === dayNum);
    if (dayTasks.length === 0) return 'upcoming';

    const completed = dayTasks.filter(t => t.status === 'completed').length;
    const inProgress = dayTasks.filter(t => t.status === 'in_progress').length;

    if (dayNum === currentDay) return 'today';
    if (completed === dayTasks.length) return 'completed';
    if (completed > 0 || inProgress > 0) return 'partially_completed';
    if (dayNum < currentDay && completed === 0) return 'missed';
    return 'upcoming';
  };

  const filteredDays = days.filter(d => {
    if (selectedWeek === 0) return true;
    if (selectedWeek === 1) return d >= 1 && d <= 7;
    if (selectedWeek === 2) return d >= 8 && d <= 14;
    if (selectedWeek === 3) return d >= 15 && d <= 21;
    if (selectedWeek === 4) return d >= 22 && d <= 30;
    return true;
  });

  const inspectedTasks = inspectedDay ? tasks.filter(t => t.dayNumber === inspectedDay) : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header & Filter Bar */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 mb-1">
            <span>30-Day Master Schedule</span>
            <span>•</span>
            <span>Currently on Day {currentDay}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Preparation Roadmap
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Complete high-intensity curriculum structured into 4 foundational and advanced blocks.
          </p>
        </div>

        {/* Week Selector Pills & Weekly Review */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto max-w-full">
            {[
              { id: 0, label: 'All 30 Days' },
              { id: 1, label: 'Week 1' },
              { id: 2, label: 'Week 2' },
              { id: 3, label: 'Week 3' },
              { id: 4, label: 'Week 4' }
            ].map(wk => (
              <button
                key={wk.id}
                onClick={() => setSelectedWeek(wk.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedWeek === wk.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {wk.label}
              </button>
            ))}
          </div>

          {selectedWeek > 0 && onOpenWeeklyReview && (
            <button
              onClick={() => onOpenWeeklyReview(selectedWeek)}
              className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold shadow-md shadow-purple-600/20 transition-all"
            >
              Week {selectedWeek} Review
            </button>
          )}
        </div>
      </div>

      {/* 30-Day Calendar Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {filteredDays.map(dayNum => {
          const dayTasks = tasks.filter(t => t.dayNumber === dayNum);
          const completed = dayTasks.filter(t => t.status === 'completed').length;
          const completionPercentage = dayTasks.length > 0 ? Math.round((completed / dayTasks.length) * 100) : 0;
          const status = getDayStatus(dayNum);
          const isToday = dayNum === currentDay;

          // Status colors & borders
          let borderClasses = 'border-slate-800 hover:border-slate-700 bg-slate-900/60';
          let statusBadge = <Badge size="sm">Upcoming</Badge>;

          if (isToday) {
            borderClasses = 'border-blue-500 bg-blue-950/20 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/50';
            statusBadge = <Badge variant="info" size="sm">Today</Badge>;
          } else if (status === 'completed') {
            borderClasses = 'border-emerald-500/40 bg-emerald-950/10';
            statusBadge = <Badge variant="success" size="sm">Done</Badge>;
          } else if (status === 'partially_completed') {
            borderClasses = 'border-amber-500/40 bg-amber-950/10';
            statusBadge = <Badge variant="warning" size="sm">{completionPercentage}%</Badge>;
          } else if (status === 'missed') {
            borderClasses = 'border-rose-500/40 bg-rose-950/10';
            statusBadge = <Badge variant="danger" size="sm">Missed</Badge>;
          }

          const dsaTask = dayTasks.find(t => t.track === 'dsa');
          const aiTask = dayTasks.find(t => t.track === 'ai');

          return (
            <div
              key={dayNum}
              onClick={() => setInspectedDay(dayNum)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${borderClasses}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-bold text-white">Day {dayNum}</span>
                  {statusBadge}
                </div>

                {/* Day highlights */}
                <div className="space-y-1.5 my-2">
                  {dsaTask && (
                    <div className="text-[11px] text-blue-300 line-clamp-1 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                      <span>{dsaTask.topic}</span>
                    </div>
                  )}
                  {aiTask && (
                    <div className="text-[11px] text-purple-300 line-clamp-1 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                      <span>{aiTask.topic}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 pt-3 border-t border-slate-800/80">
                <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1">
                  <span>{completed}/{dayTasks.length} tasks</span>
                  <span>{completionPercentage}%</span>
                </div>
                <ProgressBar
                  progress={completionPercentage}
                  colorClass={isToday ? 'bg-blue-500' : status === 'completed' ? 'bg-emerald-500' : 'bg-slate-600'}
                  heightClass="h-1"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Inspected Day Curriculum Details Modal */}
      {inspectedDay && (
        <Modal
          isOpen={true}
          onClose={() => setInspectedDay(null)}
          title={`Day ${inspectedDay} Curriculum & Objectives`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs text-slate-400">
                {inspectedTasks.length} scheduled preparation tracks
              </span>
              <button
                onClick={() => {
                  onNavigateToDay(inspectedDay);
                  setInspectedDay(null);
                }}
                className="flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300"
              >
                <span>Open in Daily Schedule</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="space-y-3">
              {inspectedTasks.map(task => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge track={task.track} size="sm">
                        {task.track.toUpperCase()}
                      </Badge>
                      <span className="text-xs font-semibold text-white">{task.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {task.description}
                    </p>
                    {task.subtopics && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {task.subtopics.slice(0, 4).map((st, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 rounded bg-slate-900 text-[10px] text-slate-400 font-mono"
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 uppercase ${
                      task.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : task.status === 'in_progress'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                onNavigateToDay(inspectedDay);
                setInspectedDay(null);
              }}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
            >
              Go to Day {inspectedDay} in Schedule
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
