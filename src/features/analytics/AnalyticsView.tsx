import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ProgressBar } from '../../components/common/ProgressBar';
import {
  BarChart3,
  Calendar,
  Flame,
  Code2,
  Calculator,
  Bot,
  GraduationCap,
  TrendingUp,
  Award,
  Clock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const {
    tasks,
    studySessions,
    dsaProblems,
    aptitudeTopics,
    aptitudeTests,
    aiTopics,
    gateTopics,
    currentDay,
    streak,
    stats,
    settings
  } = useData();

  const [activeTab, setActiveTab] = useState<'overall' | 'dsa' | 'aptitude' | 'ai' | 'gate'>('overall');

  // Daily Study Hours Chart Data (Day 1 to currentDay or last 7 days)
  const studyDays = Array.from({ length: Math.max(7, Math.min(30, currentDay + 2)) }, (_, i) => i + 1);

  const dailyHoursData = studyDays.map(dayNum => {
    const dayTasks = tasks.filter(t => t.dayNumber === dayNum);
    const completedTasks = dayTasks.filter(t => t.status === 'completed');
    const actualMins = dayTasks.reduce((acc, t) => acc + (t.status === 'completed' ? t.estimatedMinutes : 0), 0);

    return {
      name: `D${dayNum}`,
      hours: Number((actualMins / 60).toFixed(1)),
      targetHours: settings.dailyHours ? (settings.dailyHours.dsa + settings.dailyHours.aptitude + settings.dailyHours.ai + settings.dailyHours.gate + settings.dailyHours.english) : 6,
      completedCount: completedTasks.length
    };
  });

  // Track Distribution Data for Pie Chart
  const trackDistribution = [
    { name: 'DSA', value: dsaProblems.filter(p => p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered').length, color: '#3b82f6' },
    { name: 'Aptitude', value: aptitudeTopics.reduce((acc, a) => acc + a.questionsAttempted, 0), color: '#10b981' },
    { name: 'AI', value: aiTopics.filter(a => a.status === 'completed').length, color: '#8b5cf6' },
    { name: 'GATE', value: gateTopics.filter(g => g.status === 'completed').length, color: '#f97316' }
  ];

  // DSA Difficulty Breakdown
  const dsaEasy = dsaProblems.filter(p => p.difficulty === 'Easy' && (p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered')).length;
  const dsaMed = dsaProblems.filter(p => p.difficulty === 'Medium' && (p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered')).length;
  const dsaHard = dsaProblems.filter(p => p.difficulty === 'Hard' && (p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered')).length;

  const dsaDiffData = [
    { name: 'Easy', count: dsaEasy, total: dsaProblems.filter(p => p.difficulty === 'Easy').length, fill: '#10b981' },
    { name: 'Medium', count: dsaMed, total: dsaProblems.filter(p => p.difficulty === 'Medium').length, fill: '#f59e0b' },
    { name: 'Hard', count: dsaHard, total: dsaProblems.filter(p => p.difficulty === 'Hard').length, fill: '#ef4444' }
  ];

  // Aptitude Accuracy Chart Data (Top 8 practiced topics)
  const aptitudeAccuracyData = aptitudeTopics
    .filter(a => a.questionsAttempted > 0)
    .slice(0, 8)
    .map(a => ({
      name: a.name.length > 12 ? a.name.substring(0, 10) + '..' : a.name,
      accuracy: a.accuracy,
      attempted: a.questionsAttempted
    }));

  // GATE Subject Breakdown
  const gateOS = gateTopics.filter(g => g.subject === 'Operating System' && g.status === 'completed').length;
  const gateCN = gateTopics.filter(g => g.subject === 'Computer Networks' && g.status === 'completed').length;
  const gateDBMS = gateTopics.filter(g => g.subject === 'DBMS' && g.status === 'completed').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 mb-1">
            <span>Verified Preparation Telemetry</span>
            <span>•</span>
            <span>Real Local Data</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Analytics & Consistency
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Data-backed visibility into study hours, problem accuracy, and career readiness.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto max-w-full">
          {[
            { id: 'overall', label: 'Overall Dashboard' },
            { id: 'dsa', label: 'DSA Breakdown' },
            { id: 'aptitude', label: 'Aptitude Accuracy' },
            { id: 'ai', label: 'AI Progress' },
            { id: 'gate', label: 'GATE Mastery' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overall' && (
        <div className="space-y-5">
          {/* Consistency 30-Day Heatmap */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Flame size={18} className="text-amber-400 fill-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  30-Day Preparation Heatmap
                </h3>
              </div>
              <span className="text-xs font-semibold text-amber-400">
                Current Streak: {streak.current} Days
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2 pt-2">
              {Array.from({ length: 30 }, (_, i) => i + 1).map(dayNum => {
                const dayTasks = tasks.filter(t => t.dayNumber === dayNum);
                const completed = dayTasks.filter(t => t.status === 'completed').length;
                const isToday = dayNum === currentDay;

                let bgClass = 'bg-slate-950 border-slate-800 text-slate-500';
                if (completed >= 4) {
                  bgClass = 'bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-sm';
                } else if (completed >= 2) {
                  bgClass = 'bg-emerald-600/60 text-white border-emerald-500/50';
                } else if (completed >= 1) {
                  bgClass = 'bg-emerald-950 text-emerald-300 border-emerald-800/60';
                }

                if (isToday) {
                  bgClass += ' ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950';
                }

                return (
                  <div
                    key={dayNum}
                    title={`Day ${dayNum}: ${completed} tasks completed`}
                    className={`h-11 rounded-xl border flex flex-col items-center justify-center p-1 transition-all ${bgClass}`}
                  >
                    <span className="text-[10px] font-mono leading-none">D{dayNum}</span>
                    <span className="text-[9px] mt-0.5 opacity-80">{completed}✓</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-end gap-2 text-[10px] text-slate-400 mt-4">
              <span>Less effort</span>
              <span className="w-3 h-3 rounded bg-slate-950 border border-slate-800" />
              <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-800" />
              <span className="w-3 h-3 rounded bg-emerald-600" />
              <span className="w-3 h-3 rounded bg-emerald-500" />
              <span>Full effort</span>
            </div>
          </Card>

          {/* Daily Study Hours Bar Chart */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Daily Curriculum Study Hours
                </h3>
                <span className="text-xs text-slate-400">Recorded across completed curriculum tasks</span>
              </div>
              <Badge variant="purple" size="sm">
                Total: {stats.totalStudyHours}h
              </Badge>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyHoursData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="hours" name="Study Hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'dsa' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-3 border-b border-slate-800">
              DSA Solved Problems by Difficulty
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {dsaDiffData.map(d => (
                <div key={d.name} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-xs font-semibold text-slate-400 uppercase">{d.name} Problems</span>
                  <div className="text-2xl font-extrabold text-white my-1" style={{ color: d.fill }}>
                    {d.count} / {d.total}
                  </div>
                  <ProgressBar
                    progress={d.total > 0 ? (d.count / d.total) * 100 : 0}
                    colorClass={`bg-[${d.fill}]`}
                    heightClass="h-1.5"
                  />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white">Independent Solves vs Assisted</span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Problems coded without looking at editorial solutions or solution walkthroughs.
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-emerald-400">
                  {stats.dsaIndependentCount} / {stats.dsaSolvedCount}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {stats.dsaSolvedCount > 0 ? Math.round((stats.dsaIndependentCount / stats.dsaSolvedCount) * 100) : 0}% independent
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'aptitude' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-3 border-b border-slate-800">
              Aptitude Topic Accuracy (%)
            </h3>

            {aptitudeAccuracyData.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                Practice topic questions or log a mock test to see your accuracy charts.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={aptitudeAccuracyData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '12px' }}
                    />
                    <Bar dataKey="accuracy" name="Accuracy %" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-3 border-b border-slate-800">
              AI Curriculum & Project Milestones
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold uppercase">15 AI Sections</span>
                <div className="text-2xl font-bold text-purple-400 my-1">
                  {stats.aiCompletedCount} / {aiTopics.length}
                </div>
                <ProgressBar
                  progress={(stats.aiCompletedCount / Math.max(1, aiTopics.length)) * 100}
                  colorClass="bg-purple-500"
                  heightClass="h-2"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold uppercase">Project Milestones Average</span>
                <div className="text-2xl font-bold text-pink-400 my-1">
                  {stats.projectsAverageProgress}%
                </div>
                <ProgressBar
                  progress={stats.projectsAverageProgress}
                  colorClass="bg-pink-500"
                  heightClass="h-2"
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'gate' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-3 border-b border-slate-800">
              GATE CS Subject Completion
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-xs text-slate-400 font-semibold uppercase">Operating Systems</span>
                <div className="text-xl font-bold text-orange-400 my-1">{gateOS} / 8 Topics</div>
                <ProgressBar progress={(gateOS / 8) * 100} colorClass="bg-orange-500" heightClass="h-1.5" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-xs text-slate-400 font-semibold uppercase">Computer Networks</span>
                <div className="text-xl font-bold text-orange-400 my-1">{gateCN} / 7 Topics</div>
                <ProgressBar progress={(gateCN / 7) * 100} colorClass="bg-orange-500" heightClass="h-1.5" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-xs text-slate-400 font-semibold uppercase">DBMS</span>
                <div className="text-xl font-bold text-orange-400 my-1">{gateDBMS} / 5 Topics</div>
                <ProgressBar progress={(gateDBMS / 5) * 100} colorClass="bg-orange-500" heightClass="h-1.5" />
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
