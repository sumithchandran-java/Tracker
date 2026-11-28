import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EnglishActivity } from '../../types';
import {
  Mic,
  Play,
  Square,
  CheckCircle2,
  Clock,
  Sparkles,
  HelpCircle,
  Volume2,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const EnglishTrackerView: React.FC = () => {
  const { englishActivities, updateEnglishActivity, addEnglishActivity } = useData();

  const [activeTab, setActiveTab] = useState<'drills' | 'hr-bank'>('drills');
  const [selectedActivity, setSelectedActivity] = useState<EnglishActivity | null>(null);

  // Speech Practice Live Timer
  const [speechTimerSeconds, setSpeechTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [targetSpeechSeconds, setTargetSpeechSeconds] = useState(120);

  // New activity modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Explain AI');
  const [newPrompt, setNewPrompt] = useState('');
  const [newMins, setNewMins] = useState(3);

  // Timer Tick
  React.useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setSpeechTimerSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const startSpeechTimer = (targetMinutes: number) => {
    setTargetSpeechSeconds(targetMinutes * 60);
    setSpeechTimerSeconds(0);
    setIsTimerRunning(true);
  };

  const stopSpeechTimer = () => {
    setIsTimerRunning(false);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const hrQuestions = [
    {
      q: 'Tell me about yourself.',
      advice: 'Give a structured 2-minute pitch: Hook -> Academic Foundation -> Technical Mastery in Java & AI -> Why this company.'
    },
    {
      q: 'Walk me through your most complex project.',
      advice: 'Structure using STAR: Problem Statement -> Architecture Decisions -> Technical Challenges overcome -> Measurable Results.'
    },
    {
      q: 'Why should we hire you over other candidates?',
      advice: 'Highlight your rare dual advantage: rigorous algorithmic problem-solving in Java combined with practical Agentic AI system building.'
    },
    {
      q: 'What is your greatest technical weakness and how do you address it?',
      advice: 'Frame a genuine area (e.g. initial tendency to over-engineer solutions) and share the exact framework you now use to stay disciplined.'
    },
    {
      q: 'Tell me about a time you had a technical disagreement with a peer.',
      advice: 'Focus on objective data-driven evaluation, benchmarking trade-offs, and prioritizing user outcome over ego.'
    }
  ];

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await addEnglishActivity({
      date: new Date().toISOString().split('T')[0],
      type: newType,
      title: newTitle.trim(),
      prompt: newPrompt.trim() || newTitle.trim(),
      durationMinutes: Number(newMins),
      feedback: '',
      mistakes: '',
      improvementNotes: '',
      completed: false
    });

    setNewTitle('');
    setNewPrompt('');
    setIsAddModalOpen(false);
  };

  const handleToggleComplete = async (activity: EnglishActivity) => {
    const updated = { ...activity, completed: !activity.completed };
    await updateEnglishActivity(updated);
    if (updated.completed) {
      try {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
      } catch (e) {}
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-1">
            <span>Interview Communication & Fluency</span>
            <span>•</span>
            <span>Daily: 30 Minutes</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            English & Interview Prep
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Master speaking cadence, technical articulation, and structured behavioral answers.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-600/20 transition-all hover:scale-105"
        >
          <Plus size={16} />
          <span>New Speaking Drill</span>
        </button>
      </div>

      {/* Spoken Practice Live Teleprompter & Timer */}
      <Card className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 border-cyan-500/20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
              Live Spoken Drill Counter
            </span>
            <h3 className="text-lg font-bold text-white">
              Speak Out Loud Without Filler Words
            </h3>
            <p className="text-xs text-slate-300 max-w-lg">
              Set a timer and verbalize your thoughts aloud. Articulate complexity without pausing with "um" or "like".
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2">
              {[1, 2, 3, 5].map(mins => (
                <button
                  key={mins}
                  onClick={() => startSpeechTimer(mins)}
                  className="px-3 py-1 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-cyan-300 transition-colors"
                >
                  {mins}-Min Drill
                </button>
              ))}
            </div>
          </div>

          {/* Digital Timer Display */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0 w-full sm:w-60">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Speaking Clock</span>
            <div className="text-4xl font-mono font-extrabold text-cyan-400 my-1">
              {formatTimer(speechTimerSeconds)}
            </div>
            <span className="text-[10px] text-slate-400 block mb-3">
              Target: {Math.round(targetSpeechSeconds / 60)} minutes
            </span>

            {isTimerRunning ? (
              <button
                onClick={stopSpeechTimer}
                className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Square size={14} fill="white" />
                <span>Stop Practice</span>
              </button>
            ) : (
              <button
                onClick={() => setIsTimerRunning(true)}
                className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play size={14} fill="white" />
                <span>Start Clock</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs: Speaking Drills vs HR Question Bank */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('drills')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'drills'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Daily Speaking Drills
        </button>
        <button
          onClick={() => setActiveTab('hr-bank')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'hr-bank'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          High-Yield HR Question Bank
        </button>
      </div>

      {activeTab === 'drills' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {englishActivities.map(activity => (
            <Card
              key={activity.id}
              className={`p-4 transition-all ${
                activity.completed ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="cyan" size="sm">{activity.type}</Badge>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock size={11} /> {activity.durationMinutes}m target
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white tracking-tight mt-1">
                    {activity.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {activity.prompt}
                  </p>
                </div>

                <button
                  onClick={() => handleToggleComplete(activity)}
                  className={`p-1.5 rounded-xl transition-colors shrink-0 ${
                    activity.completed
                      ? 'text-cyan-400 bg-cyan-500/10'
                      : 'text-slate-500 hover:text-cyan-400 bg-slate-950 border border-slate-800'
                  }`}
                >
                  <CheckCircle2 size={20} />
                </button>
              </div>

              {activity.improvementNotes && (
                <div className="mt-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
                  <span className="text-cyan-400 font-bold block mb-0.5">Focus Note:</span>
                  {activity.improvementNotes}
                </div>
              )}

              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/80">
                <button
                  onClick={() => startSpeechTimer(activity.durationMinutes)}
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Practice with Timer</span>
                </button>
                <button
                  onClick={() => setSelectedActivity(activity)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Feedback & Mistakes
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3.5">
          {hrQuestions.map((hr, index) => (
            <Card key={index} className="p-4 bg-slate-900/90 border-slate-800">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  #{index + 1}
                </div>
                <div className="space-y-1.5 flex-1">
                  <h4 className="text-sm font-bold text-white tracking-tight">
                    {hr.q}
                  </h4>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono text-[11px]">
                    <span className="text-cyan-400 font-bold block mb-1">Winning Strategy:</span>
                    {hr.advice}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add New Drill Modal */}
      {isAddModalOpen && (
        <Modal isOpen={true} onClose={() => setIsAddModalOpen(false)} title="New Spoken Drill" maxWidth="md">
          <form onSubmit={handleCreateActivity} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Explain Binary Search Tree rotations"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Activity Type</label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option>Self-Introduction</option>
                  <option>Explain DSA</option>
                  <option>Explain AI</option>
                  <option>Project Pitch</option>
                  <option>HR Question</option>
                  <option>Behavioral STAR</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target Duration (Mins)</label>
                <input
                  type="number"
                  min={1}
                  value={newMins}
                  onChange={e => setNewMins(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Speaking Prompt</label>
              <textarea
                rows={3}
                value={newPrompt}
                onChange={e => setNewPrompt(e.target.value)}
                placeholder="Specific scenario or question to answer..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 custom-scrollbar"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-600/20 transition-all"
            >
              Add Spoken Drill
            </button>
          </form>
        </Modal>
      )}

      {/* Feedback / Notes Modal */}
      {selectedActivity && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedActivity(null)}
          title={`Debrief: ${selectedActivity.title}`}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Grammar & Pronunciation Mistakes</label>
              <textarea
                rows={3}
                value={selectedActivity.mistakes || ''}
                onChange={e => setSelectedActivity({ ...selectedActivity, mistakes: e.target.value })}
                placeholder="Filler words used, pauses, mispronounced terminology..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 custom-scrollbar"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Improvement Notes</label>
              <textarea
                rows={3}
                value={selectedActivity.improvementNotes || ''}
                onChange={e => setSelectedActivity({ ...selectedActivity, improvementNotes: e.target.value })}
                placeholder="What adjustments to cadence or sentence structure will you make next time?"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 custom-scrollbar"
              />
            </div>

            <button
              onClick={async () => {
                await updateEnglishActivity(selectedActivity);
                setSelectedActivity(null);
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
            >
              Save Feedback
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
