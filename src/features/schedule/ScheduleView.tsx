import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { TrackType, TaskStatus, CurriculumTask } from '../../types';
import {
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ScheduleViewProps {
  initialDay?: number;
  onOpenTimerWithTask: (track: TrackType, taskTitle: string) => void;
  onOpenDailyReview: () => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  initialDay,
  onOpenTimerWithTask,
  onOpenDailyReview
}) => {
  const {
    tasks,
    currentDay,
    settings,
    updateTask,
    moveTaskToTomorrow,
    moveTaskToBacklog,
    studySessions
  } = useData();

  const [selectedDay, setSelectedDay] = useState<number>(initialDay || currentDay);

  React.useEffect(() => {
    if (initialDay !== undefined && initialDay >= 1 && initialDay <= 30) {
      setSelectedDay(initialDay);
    }
  }, [initialDay]);
  const [filterTrack, setFilterTrack] = useState<string>('all');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState<string>('');

  const dayTasks = tasks.filter(t => t.dayNumber === selectedDay);
  const filteredTasks = filterTrack === 'all'
    ? dayTasks
    : dayTasks.filter(t => t.track === filterTrack);

  const completedCount = dayTasks.filter(t => t.status === 'completed').length;
  const skippedCount = dayTasks.filter(t => t.status === 'skipped').length;
  const totalPlannedMinutes = dayTasks.reduce((acc, t) => acc + t.estimatedMinutes, 0);

  // Actual minutes studied on this day
  const todayStr = new Date().toISOString().split('T')[0];
  const actualStudyMinutes = studySessions
    .filter(s => s.startTime && s.startTime.startsWith(todayStr))
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  const handleStatusChange = async (task: CurriculumTask, newStatus: TaskStatus) => {
    const updated = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : null
    };
    await updateTask(updated);

    if (newStatus === 'completed') {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  };

  const startNotesEdit = (task: CurriculumTask) => {
    setEditingNotesId(task.id);
    setTempNotes(task.notes || '');
  };

  const saveNotes = async (task: CurriculumTask) => {
    await updateTask({ ...task, notes: tempNotes });
    setEditingNotesId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header & Day Selector Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            onClick={() => setSelectedDay(prev => Math.max(1, prev - 1))}
            disabled={selectedDay <= 1}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-lg font-bold text-white tracking-tight">Day {selectedDay} of 30</span>
              {selectedDay === currentDay && (
                <Badge variant="info" size="sm">Today</Badge>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Curriculum & Daily Schedule
            </p>
          </div>

          <button
            onClick={() => setSelectedDay(prev => Math.min(30, prev + 1))}
            disabled={selectedDay >= 30}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Quick jump to today */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedDay(currentDay)}
            className="px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-semibold hover:bg-blue-600/30 transition-colors shrink-0"
          >
            Jump to Today (Day {currentDay})
          </button>

          {/* Track Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {['all', 'dsa', 'aptitude', 'ai', 'gate', 'english'].map(trk => (
              <button
                key={trk}
                onClick={() => setFilterTrack(trk)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase transition-all ${
                  filterTrack === trk
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {trk}
              </button>
            ))}
          </div>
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
                Reduced daily targets: DSA 60m • Aptitude 30m • AI 45m • GATE 30m • English 15m (3h total). Keep your streak alive!
              </p>
            </div>
          </div>
          <Badge variant="warning" size="sm">3h Target</Badge>
        </div>
      )}

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="mx-auto text-slate-600 mb-2" size={32} />
            <h4 className="text-sm font-semibold text-slate-300">No tasks found for this filter</h4>
            <p className="text-xs text-slate-500 mt-1">Try switching tracks or day.</p>
          </Card>
        ) : (
          filteredTasks.map(task => {
            const isCompleted = task.status === 'completed';
            const isSkipped = task.status === 'skipped';
            const isEditingNotes = editingNotesId === task.id;

            return (
              <Card
                key={task.id}
                className={`p-5 transition-all ${
                  isCompleted
                    ? 'bg-slate-950/60 border-slate-800/60'
                    : isSkipped
                    ? 'bg-slate-950/40 border-slate-900 opacity-60'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-md'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left Column: Title, Topic, Objectives */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge track={task.track}>{task.track.toUpperCase()}</Badge>
                      <span className="text-xs font-bold text-slate-400">Day {task.dayNumber}</span>
                      <span className="text-xs text-slate-500">•</span>
                      <span className="text-xs font-medium text-slate-300">{task.topic}</span>
                      <span className="text-xs text-slate-500">•</span>
                      <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                        <Clock size={12} /> {task.estimatedMinutes}m
                      </span>
                    </div>

                    <h3 className={`text-base font-bold tracking-tight ${isCompleted ? 'line-through text-slate-400' : 'text-white'}`}>
                      {task.title}
                    </h3>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {task.description}
                    </p>

                    {/* Subtopics Tags */}
                    {task.subtopics && task.subtopics.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {task.subtopics.map((st, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[10px] text-slate-400 font-medium"
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Learning Objectives */}
                    {task.learningObjectives && task.learningObjectives.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                          Key Objectives
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {task.learningObjectives.map((obj, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-blue-400 font-bold mt-0.5">•</span>
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Resource Links */}
                    {task.resourceLinks && task.resourceLinks.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        {task.resourceLinks.map((link, i) => (
                          <a
                            key={i}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 hover:underline"
                          >
                            <span>Resource {i + 1}</span>
                            <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Notes Box */}
                    {isEditingNotes ? (
                      <div className="pt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={tempNotes}
                          onChange={e => setTempNotes(e.target.value)}
                          placeholder="Add your study notes or questions for this task..."
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => saveNotes(task)}
                            className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                          >
                            Save Note
                          </button>
                          <button
                            onClick={() => setEditingNotesId(null)}
                            className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : task.notes ? (
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 mt-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                          <span className="uppercase font-semibold">Your Notes</span>
                          <button
                            onClick={() => startNotesEdit(task)}
                            className="text-blue-400 hover:underline"
                          >
                            Edit
                          </button>
                        </div>
                        <p>{task.notes}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => startNotesEdit(task)}
                        className="text-[11px] text-slate-500 hover:text-slate-300 pt-1 inline-block"
                      >
                        + Add study notes
                      </button>
                    )}
                  </div>

                  {/* Right Column: Actions & Status */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800 shrink-0">
                    {/* Status Dropdown */}
                    <select
                      value={task.status}
                      onChange={e => handleStatusChange(task, e.target.value as TaskStatus)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        task.status === 'completed'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : task.status === 'in_progress'
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          : task.status === 'needs_revision'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          : task.status === 'skipped'
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="needs_revision">Needs Revision</option>
                      <option value="skipped">Skipped</option>
                    </select>

                    {/* Start Focus Timer Button */}
                    <button
                      onClick={() => onOpenTimerWithTask(task.track, task.title)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-purple-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Clock size={14} />
                      <span>Start Timer</span>
                    </button>

                    {/* Reschedule / Backlog Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        title="Move to tomorrow"
                        onClick={() => moveTaskToTomorrow(task)}
                        className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors text-[11px]"
                      >
                        +1 Day
                      </button>
                      <button
                        title="Move to Backlog"
                        onClick={() => moveTaskToBacklog(task, 'Postponed from Day ' + task.dayNumber)}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors text-[11px]"
                      >
                        Backlog
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* End of Day Completion Summary */}
      <Card className="p-5 bg-gradient-to-r from-slate-900 to-slate-950 border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Day {selectedDay} Target Completion Summary
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Planned: {(totalPlannedMinutes / 60).toFixed(1)}h • Actual: {(actualStudyMinutes / 60).toFixed(1)}h • {completedCount} of {dayTasks.length} tasks completed ({dayTasks.length > 0 ? Math.round((completedCount / dayTasks.length) * 100) : 0}%)
            </p>
          </div>

          <button
            onClick={onOpenDailyReview}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition-all shrink-0"
          >
            <BookOpen size={16} />
            <span>Complete Day {selectedDay} Reflection</span>
          </button>
        </div>
      </Card>
    </div>
  );
};
