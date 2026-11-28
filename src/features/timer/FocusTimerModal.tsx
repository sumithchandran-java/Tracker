import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '../../components/common/Modal';
import { useData } from '../../hooks/useData';
import { TrackType } from '../../types';
import { Play, Pause, RotateCcw, CheckCircle2, Flame, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTrack?: TrackType;
  initialTaskTitle?: string;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  initialTrack = 'dsa',
  initialTaskTitle = ''
}) => {
  const { addStudySession, studySessions, settings } = useData();
  const [selectedTrack, setSelectedTrack] = useState<TrackType>(initialTrack);
  const [taskTitle, setTaskTitle] = useState(initialTaskTitle);
  const [targetDuration, setTargetDuration] = useState(25); // minutes
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled ?? true);
  const [sessionNotes, setSessionNotes] = useState('');
  const sessionStartTimeRef = useRef<string | null>(null);

  // Update track when opened with initialTrack
  useEffect(() => {
    if (isOpen) {
      setSelectedTrack(initialTrack);
      setTaskTitle(initialTaskTitle);
    }
  }, [isOpen, initialTrack, initialTaskTitle]);

  // Set preset duration
  const setPreset = (mins: number) => {
    if (isRunning) return;
    setTargetDuration(mins);
    setSecondsRemaining(mins * 60);
  };

  // Play audio chime
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) {
      console.warn('Audio chime unsupported or blocked', e);
    }
  };

  // Timer Tick Loop
  useEffect(() => {
    let timer: any = null;
    if (isRunning && secondsRemaining > 0) {
      if (!sessionStartTimeRef.current) {
        sessionStartTimeRef.current = new Date().toISOString();
      }
      timer = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleFinish(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsRemaining]);

  const handleStart = () => {
    if (!sessionStartTimeRef.current) {
      sessionStartTimeRef.current = new Date().toISOString();
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsRemaining(targetDuration * 60);
    sessionStartTimeRef.current = null;
  };

  const handleFinish = async (completedNaturally = false) => {
    setIsRunning(false);
    const elapsedSeconds = targetDuration * 60 - secondsRemaining;
    const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

    // Save session in DB
    await addStudySession({
      startTime: sessionStartTimeRef.current || new Date().toISOString(),
      endTime: new Date().toISOString(),
      durationMinutes: elapsedMinutes,
      track: selectedTrack,
      taskTitle: taskTitle || `${selectedTrack.toUpperCase()} Focus Session`,
      notes: sessionNotes,
      completed: completedNaturally || elapsedMinutes >= 15
    });

    if (completedNaturally) {
      playChime();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }

    sessionStartTimeRef.current = null;
    setSessionNotes('');
    setSecondsRemaining(targetDuration * 60);
    onClose();
  };

  // Focus time stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todayMinutes = studySessions
    .filter(s => s.startTime && s.startTime.startsWith(todayStr))
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = Math.round(
    ((targetDuration * 60 - secondsRemaining) / (targetDuration * 60)) * 100
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="PrepPilot Focus Chamber" maxWidth="md">
      <div className="flex flex-col items-center">
        {/* Preset Selectors */}
        <div className="flex items-center gap-2 mb-6 w-full justify-center">
          {[25, 50, 90].map(mins => (
            <button
              key={mins}
              disabled={isRunning}
              onClick={() => setPreset(mins)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                targetDuration === mins
                  ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white disabled:opacity-50'
              }`}
            >
              {mins}m Pomodoro
            </button>
          ))}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
            <input
              type="number"
              disabled={isRunning}
              min={1}
              max={180}
              value={targetDuration}
              onChange={e => {
                const val = Math.max(1, Math.min(180, Number(e.target.value)));
                setTargetDuration(val);
                setSecondsRemaining(val * 60);
              }}
              className="w-10 bg-transparent text-center text-xs font-semibold text-slate-200 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500 font-medium">m</span>
          </div>
        </div>

        {/* Circular Display */}
        <div className="relative w-56 h-56 flex flex-col items-center justify-center rounded-full bg-slate-950 border-4 border-slate-800 shadow-inner my-2">
          {/* Subtle Progress Ring */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="112"
              cy="112"
              r="98"
              stroke="#1e293b"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="112"
              cy="112"
              r="98"
              stroke="#3b82f6"
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 98}
              strokeDashoffset={2 * Math.PI * 98 * (1 - progressPercentage / 100)}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-300"
            />
          </svg>

          {/* Time text */}
          <span className="text-4xl font-mono font-bold text-white tracking-wider z-10">
            {formatTime(secondsRemaining)}
          </span>
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest mt-1 z-10">
            {selectedTrack.toUpperCase()}
          </span>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 z-10">
            <Flame size={12} className="text-amber-400" />
            <span>{Math.round(todayMinutes / 60 * 10) / 10}h today</span>
          </div>
        </div>

        {/* Track & Task Selector */}
        <div className="w-full mt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(['dsa', 'aptitude', 'ai', 'gate', 'english', 'projects'] as TrackType[]).map(t => (
              <button
                key={t}
                disabled={isRunning}
                onClick={() => setSelectedTrack(t)}
                className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all uppercase ${
                  selectedTrack === t
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white disabled:opacity-50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={taskTitle}
            onChange={e => setTaskTitle(e.target.value)}
            placeholder="Focus objective (e.g. Sliding window problems)..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
          />

          <input
            type="text"
            value={sessionNotes}
            onChange={e => setSessionNotes(e.target.value)}
            placeholder="Session debrief or key takeaways (optional)..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Timer Control Buttons */}
        <div className="flex items-center gap-3 mt-6 w-full">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
            >
              <Play size={16} fill="white" />
              <span>Start Session</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-600/30 transition-all"
            >
              <Pause size={16} fill="white" />
              <span>Pause</span>
            </button>
          )}

          <button
            onClick={handleReset}
            title="Reset Timer"
            className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw size={16} />
          </button>

          <button
            onClick={() => handleFinish(false)}
            title="Log and finish session early"
            className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
          >
            <CheckCircle2 size={16} />
            <span className="hidden sm:inline">Finish</span>
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Chime' : 'Enable Chime'}
            className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            {soundEnabled ? <Volume2 size={16} className="text-blue-400" /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>
    </Modal>
  );
};
