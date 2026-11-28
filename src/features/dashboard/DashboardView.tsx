import React from 'react';
import { useData } from '../../hooks/useData';
import { NavTab } from '../../components/layout/Sidebar';
import { Card } from '../../components/common/Card';
import { ProgressRing } from '../../components/common/ProgressRing';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Badge } from '../../components/common/Badge';
import {
  Code2,
  Calculator,
  Bot,
  GraduationCap,
  Mic,
  ArrowRight,
  Flame,
  CheckCircle2,
  Clock,
  RotateCcw,
  BookOpen
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
  onOpenTimer: () => void;
  onOpenDailyReview: () => void;
  onOpenWeeklyReview?: (week: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenTimer,
  onOpenDailyReview,
  onOpenWeeklyReview
}) => {
  const { currentDay, streak, stats, tasks, dsaProblems, aptitudeTopics, aiTopics, gateTopics, englishActivities, settings, updateTask } = useData();

  const daysRemaining = Math.max(0, settings.targetDays - currentDay);

  // Time greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const todayDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  // Today's tasks
  const todayTasks = tasks.filter(t => t.dayNumber === currentDay);
  const todayCompleted = todayTasks.filter(t => t.status === 'completed');

  // Revision count
  const todayStr = new Date().toISOString().split('T')[0];
  const dueDsa = dsaProblems.filter(p => (p.nextRevisionDate && p.nextRevisionDate <= todayStr) || p.status === 'Needs Revision');
  const dueAi = aiTopics.filter(a => (a.revisionDate && a.revisionDate <= todayStr) || a.status === 'needs_revision');
  const dueGate = gateTopics.filter(g => (g.revisionDate && g.revisionDate <= todayStr) || g.status === 'needs_revision');
  const totalRevisionsDue = dueDsa.length + dueAi.length + dueGate.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-blue-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 mb-1">
            <span>{todayDateFormatted}</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-400">
              <Flame size={13} className="fill-amber-400" />
              {streak.current}-Day Streak
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {getGreeting()}, PrepPilot.
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            You are on <span className="font-semibold text-white">Day {currentDay} of {settings.targetDays}</span>. {daysRemaining} days remaining in your intensive preparation cycle.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={onOpenTimer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all hover:scale-105"
          >
            <Clock size={16} />
            <span>Start Focus Timer</span>
          </button>
          <button
            onClick={onOpenDailyReview}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <BookOpen size={16} />
            <span className="hidden sm:inline">Daily Review</span>
          </button>
        </div>
      </div>

      {/* Minimum Effort Mode Banner */}
      {settings.isMinEffortMode && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">⚡</span>
            <div>
              <span className="font-bold uppercase tracking-wider text-amber-300">Minimum Effort Mode Active</span>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                Reduced 3h daily target. Today counts toward your streak!
              </p>
            </div>
          </div>
          <Badge variant="warning" size="sm">Minimum Effort Mode</Badge>
        </div>
      )}

      {/* Hero Stats Card with Circular Ring */}
      <Card className="p-5 sm:p-6 bg-slate-900/90">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Circular Progress & Readiness */}
          <div className="flex items-center gap-5 sm:gap-6">
            <ProgressRing
              progress={stats.overallCompletion}
              size={128}
              strokeWidth={11}
              color="#3b82f6"
              sublabel="Complete"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Completion</span>
                <Badge variant="info" size="sm">Day {currentDay}</Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                {stats.totalTasksCompleted} / {stats.totalTasksCount} Targets
              </h2>
              <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                <span>Readiness Score: <b className="text-blue-400 font-bold">{stats.readinessScore}/100</b></span>
                <span>•</span>
                <span>Study Time: <b className="text-emerald-400 font-semibold">{stats.totalStudyHours}h</b></span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">DSA Solved</span>
              <div className="text-lg font-bold text-blue-400 mt-0.5">{stats.dsaSolvedCount}</div>
              <span className="text-[10px] text-slate-500">{stats.dsaIndependentCount} independent</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Aptitude Qs</span>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">{stats.aptitudeAttemptedCount}</div>
              <span className="text-[10px] text-slate-500">Attempted</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">AI Topics</span>
              <div className="text-lg font-bold text-purple-400 mt-0.5">{stats.aiCompletedCount}</div>
              <span className="text-[10px] text-slate-500">Projects: {stats.projectsAverageProgress}%</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">GATE Topics</span>
              <div className="text-lg font-bold text-orange-400 mt-0.5">{stats.gateCompletedCount}</div>
              <span className="text-[10px] text-slate-500">Mastered</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Revision Alert Banner if Revisions are due */}
      {totalRevisionsDue > 0 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
              <RotateCcw size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Spaced Revision Due Today
              </h4>
              <p className="text-xs text-amber-200/90 mt-0.5">
                You have {totalRevisionsDue} items due for review today ({dueDsa.length} DSA, {dueAi.length} AI, {dueGate.length} GATE).
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('revisions')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold border border-amber-500/40 transition-colors shrink-0"
          >
            <span>Review Now</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Today's Agenda Snapshot */}
      <Card className="p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white tracking-tight uppercase">
              Today's Curriculum (Day {currentDay})
            </h3>
            <Badge variant="info" size="sm">
              {todayCompleted.length}/{todayTasks.length} Completed
            </Badge>
          </div>
          <button
            onClick={() => onNavigate('schedule')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Full Schedule</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="space-y-2.5">
          {todayTasks.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">No tasks scheduled for today.</p>
          ) : (
            todayTasks.map(task => {
              const isCompleted = task.status === 'completed';
              return (
                <div
                  key={task.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border transition-all ${
                    isCompleted
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-80'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => {
                        const newStatus = isCompleted ? 'not_started' : 'completed';
                        updateTask({
                          ...task,
                          status: newStatus,
                          completedAt: newStatus === 'completed' ? new Date().toISOString() : null
                        });
                      }}
                      className={`mt-0.5 p-1 rounded-lg transition-colors ${
                        isCompleted
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : 'text-slate-500 hover:text-emerald-400 bg-slate-900 border border-slate-800'
                      }`}
                    >
                      <CheckCircle2 size={18} />
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge track={task.track} size="sm">
                          {task.track.toUpperCase()}
                        </Badge>
                        <span className={`text-xs font-semibold ${isCompleted ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                          {task.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {task.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-2 sm:mt-0 pl-8 sm:pl-0">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {task.estimatedMinutes}m
                    </span>
                    <button
                      onClick={() => onNavigate('schedule')}
                      className="text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      Details
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* 5 Track Progress Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Track 1: DSA */}
        <Card hoverEffect className="p-4 bg-slate-900/80 border-blue-500/20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Code2 size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">DSA & Coding</h4>
                <span className="text-[10px] text-blue-400 font-medium">Daily: 2 Hours</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('dsa')}
              className="text-slate-400 hover:text-blue-400 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Problems Solved:</span>
              <span className="font-bold text-blue-400">{stats.dsaSolvedCount}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Independent Solves:</span>
              <span className="font-semibold text-slate-200">{stats.dsaIndependentCount}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Revision Pending:</span>
              <span className="font-semibold text-amber-400">{dueDsa.length}</span>
            </div>
            <ProgressBar
              progress={(stats.dsaSolvedCount / Math.max(1, dsaProblems.length)) * 100}
              colorClass="bg-blue-500"
              heightClass="h-1.5"
            />
          </div>
        </Card>

        {/* Track 2: Aptitude */}
        <Card hoverEffect className="p-4 bg-slate-900/80 border-emerald-500/20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Calculator size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Aptitude</h4>
                <span className="text-[10px] text-emerald-400 font-medium">Daily: 1 Hour</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('aptitude')}
              className="text-slate-400 hover:text-emerald-400 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Questions Attempted:</span>
              <span className="font-bold text-emerald-400">{stats.aptitudeAttemptedCount}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Syllabus Topics:</span>
              <span className="font-semibold text-slate-200">{aptitudeTopics.length} Topics</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Weak Topics Flagged:</span>
              <span className="font-semibold text-rose-400">
                {aptitudeTopics.filter(a => a.questionsAttempted >= 10 && a.accuracy < 70).length}
              </span>
            </div>
            <ProgressBar
              progress={Math.min(100, (stats.aptitudeAttemptedCount / 400) * 100)}
              colorClass="bg-emerald-500"
              heightClass="h-1.5"
            />
          </div>
        </Card>

        {/* Track 3: AI & GenAI */}
        <Card hoverEffect className="p-4 bg-slate-900/80 border-purple-500/20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Bot size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">AI & Agentic AI</h4>
                <span className="text-[10px] text-purple-400 font-medium">Daily: 1.5 Hours</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('ai')}
              className="text-slate-400 hover:text-purple-400 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Sections Mastered:</span>
              <span className="font-bold text-purple-400">
                {stats.aiCompletedCount} / {aiTopics.length}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Projects Progress:</span>
              <span className="font-semibold text-pink-400">{stats.projectsAverageProgress}%</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Core Focus:</span>
              <span className="font-semibold text-slate-200">RAG, LangGraph, Qdrant</span>
            </div>
            <ProgressBar
              progress={(stats.aiCompletedCount / Math.max(1, aiTopics.length)) * 100}
              colorClass="bg-purple-500"
              heightClass="h-1.5"
            />
          </div>
        </Card>

        {/* Track 4: GATE Core CS */}
        <Card hoverEffect className="p-4 bg-slate-900/80 border-orange-500/20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400">
                <GraduationCap size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">GATE Core CS</h4>
                <span className="text-[10px] text-orange-400 font-medium">Daily: 1 Hour</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('gate')}
              className="text-slate-400 hover:text-orange-400 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Subjects:</span>
              <span className="font-semibold text-slate-200">OS, CN, DBMS</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Completed Topics:</span>
              <span className="font-bold text-orange-400">
                {stats.gateCompletedCount} / {gateTopics.length}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">PYQs Attempted:</span>
              <span className="font-semibold text-slate-200">
                {gateTopics.reduce((acc, g) => acc + g.pyqsAttempted, 0)}
              </span>
            </div>
            <ProgressBar
              progress={(stats.gateCompletedCount / Math.max(1, gateTopics.length)) * 100}
              colorClass="bg-orange-500"
              heightClass="h-1.5"
            />
          </div>
        </Card>

        {/* Track 5: English & Interviews */}
        <Card hoverEffect className="p-4 bg-slate-900/80 border-cyan-500/20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                <Mic size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">English & HR</h4>
                <span className="text-[10px] text-cyan-400 font-medium">Daily: 30 Mins</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('english')}
              className="text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Activities Practiced:</span>
              <span className="font-bold text-cyan-400">
                {englishActivities.filter(e => e.completed).length} / {englishActivities.length}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Core Objectives:</span>
              <span className="font-semibold text-slate-200">Self-Intro, STAR, Project Pitch</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Communication Mode:</span>
              <span className="font-semibold text-emerald-400">Daily Speaking Drills</span>
            </div>
            <ProgressBar
              progress={(englishActivities.filter(e => e.completed).length / Math.max(1, englishActivities.length)) * 100}
              colorClass="bg-cyan-500"
              heightClass="h-1.5"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};
