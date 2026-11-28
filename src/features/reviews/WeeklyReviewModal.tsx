import React from 'react';
import { Modal } from '../../components/common/Modal';
import { useData } from '../../hooks/useData';
import { Award, TrendingUp, AlertTriangle } from 'lucide-react';

interface WeeklyReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  weekNumber: number; // 1, 2, 3, 4
}

export const WeeklyReviewModal: React.FC<WeeklyReviewModalProps> = ({
  isOpen,
  onClose,
  weekNumber
}) => {
  const { tasks, dsaProblems, aptitudeTopics, aiTopics, gateTopics, studySessions, settings } = useData();

  const startDay = (weekNumber - 1) * 7 + 1;
  const endDay = Math.min(30, weekNumber * 7);

  const weekTasks = tasks.filter(t => t.dayNumber >= startDay && t.dayNumber <= endDay);
  const completedTasks = weekTasks.filter(t => t.status === 'completed');
  const completionRate = weekTasks.length > 0 ? Math.round((completedTasks.length / weekTasks.length) * 100) : 0;

  const plannedHours = weekTasks.reduce((acc, t) => acc + t.estimatedMinutes, 0) / 60;
  const actualMinutes = studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const actualHours = Math.round((actualMinutes / 60) * 10) / 10;

  const dsaSolved = dsaProblems.filter(p => p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered');
  const independentSolves = dsaProblems.filter(p => p.solvedIndependently || p.status === 'Solved Independently');
  const independentPercent = dsaSolved.length > 0 ? Math.round((independentSolves.length / dsaSolved.length) * 100) : 0;

  const weakAptitude = aptitudeTopics.filter(a => a.questionsAttempted >= 10 && a.accuracy < 70);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Week ${weekNumber} Comprehensive Review (Days ${startDay}-${endDay})`} maxWidth="lg">
      <div className="space-y-5">
        {/* Top Header Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-tr from-blue-950/60 to-purple-950/40 border border-blue-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Milestone Review</span>
            <h4 className="text-base font-bold text-white mt-0.5">Week {weekNumber} Retrospective</h4>
            <p className="text-xs text-slate-300 mt-1">
              {completionRate}% of planned curriculum targets achieved.
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <Award size={28} />
          </div>
        </div>

        {/* 4 Grid Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Planned Hours</span>
            <div className="text-lg font-bold text-slate-200 mt-1">{plannedHours.toFixed(1)}h</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Actual Hours</span>
            <div className="text-lg font-bold text-emerald-400 mt-1">{actualHours}h</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">DSA Solved</span>
            <div className="text-lg font-bold text-blue-400 mt-1">{dsaSolved.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Independent %</span>
            <div className="text-lg font-bold text-purple-400 mt-1">{independentPercent}%</div>
          </div>
        </div>

        {/* Track Health Summary */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <TrendingUp size={16} className="text-emerald-400" />
            <span>Track Breakdown & Mastery</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
              <span className="text-slate-400">DSA & Coding</span>
              <span className="font-semibold text-blue-400">{dsaSolved.length} problems solved</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Artificial Intelligence</span>
              <span className="font-semibold text-purple-400">
                {aiTopics.filter(a => a.status === 'completed').length} / {aiTopics.length} topics
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
              <span className="text-slate-400">GATE Computer Science</span>
              <span className="font-semibold text-orange-400">
                {gateTopics.filter(g => g.status === 'completed').length} / {gateTopics.length} topics
              </span>
            </div>
          </div>
        </div>

        {/* Weak Areas Watchlist */}
        {weakAptitude.length > 0 && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs">
            <div className="flex items-center gap-2 text-rose-300 font-semibold mb-2">
              <AlertTriangle size={15} />
              <span>Flagged Weak Areas for Revision</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              {weakAptitude.map(w => (
                <li key={w.id}>
                  {w.name} — Accuracy: {w.accuracy}% ({w.correctAnswers}/{w.questionsAttempted})
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
        >
          Close Review
        </button>
      </div>
    </Modal>
  );
};
