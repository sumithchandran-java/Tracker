import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/common/Modal';
import { useData } from '../../hooks/useData';
import { Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DailyReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyReviewModal: React.FC<DailyReviewModalProps> = ({ isOpen, onClose }) => {
  const { currentDay, saveDailyReview, dailyReviews, tasks, studySessions, dsaProblems } = useData();
  const todayStr = new Date().toISOString().split('T')[0];

  const existingReview = dailyReviews.find(r => r.date === todayStr);

  const [whatILearned, setWhatILearned] = useState('');
  const [whatICompleted, setWhatICompleted] = useState('');
  const [whatIStruggledWith, setWhatIStruggledWith] = useState('');
  const [topicsNeedingRevision, setTopicsNeedingRevision] = useState('');
  const [problemsSolvedCount, setProblemsSolvedCount] = useState(0);
  const [questionsPracticedCount, setQuestionsPracticedCount] = useState(0);
  const [studyHours, setStudyHours] = useState(0);
  const [improvementTomorrow, setImprovementTomorrow] = useState('');
  const [rating, setRating] = useState(5);

  useEffect(() => {
    if (existingReview) {
      setWhatILearned(existingReview.whatILearned);
      setWhatICompleted(existingReview.whatICompleted);
      setWhatIStruggledWith(existingReview.whatIStruggledWith);
      setTopicsNeedingRevision(existingReview.topicsNeedingRevision);
      setProblemsSolvedCount(existingReview.problemsSolvedCount);
      setQuestionsPracticedCount(existingReview.questionsPracticedCount);
      setStudyHours(existingReview.studyHours);
      setImprovementTomorrow(existingReview.improvementTomorrow);
      setRating(existingReview.rating);
    } else {
      // Calculate today's stats automatically
      const todayTasks = tasks.filter(t => t.dayNumber === currentDay && t.status === 'completed');
      const todaySessions = studySessions.filter(s => s.startTime && s.startTime.startsWith(todayStr));
      const totalMins = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

      const solvedToday = dsaProblems.filter(p => p.solvedDate === todayStr).length;

      setWhatICompleted(todayTasks.map(t => t.title).join(', '));
      setStudyHours(Math.round((totalMins / 60) * 10) / 10);
      setProblemsSolvedCount(solvedToday);
      setQuestionsPracticedCount(todayTasks.reduce((acc, t) => acc + (t.practiceCount || 0), 0));
    }
  }, [existingReview, tasks, studySessions, currentDay, todayStr, dsaProblems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDailyReview({
      date: todayStr,
      dayNumber: currentDay,
      whatILearned,
      whatICompleted,
      whatIStruggledWith,
      topicsNeedingRevision,
      problemsSolvedCount: Number(problemsSolvedCount),
      questionsPracticedCount: Number(questionsPracticedCount),
      studyHours: Number(studyHours),
      improvementTomorrow,
      rating
    });

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch (err) {}

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Day ${currentDay} Daily Reflection`} maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-xs font-semibold text-slate-300">How would you rate today's focus?</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
              >
                <Star
                  size={18}
                  className={star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Form fields */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">1. What did I learn today?</label>
          <textarea
            required
            rows={2}
            value={whatILearned}
            onChange={e => setWhatILearned(e.target.value)}
            placeholder="Core algorithmic patterns, AI concepts, or OS formulas mastered..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">2. What did I complete?</label>
          <input
            type="text"
            value={whatICompleted}
            onChange={e => setWhatICompleted(e.target.value)}
            placeholder="Specific tasks completed..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">3. Problems Solved</label>
            <input
              type="number"
              min={0}
              value={problemsSolvedCount}
              onChange={e => setProblemsSolvedCount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">4. Study Hours</label>
            <input
              type="number"
              step={0.1}
              min={0}
              value={studyHours}
              onChange={e => setStudyHours(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">5. What did I struggle with?</label>
          <textarea
            rows={2}
            value={whatIStruggledWith}
            onChange={e => setWhatIStruggledWith(e.target.value)}
            placeholder="Edge cases, tricky pointers, complex proofs, or time management..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">6. Which topics need revision?</label>
          <input
            type="text"
            value={topicsNeedingRevision}
            onChange={e => setTopicsNeedingRevision(e.target.value)}
            placeholder="e.g. Monotonic stack boundary pops, CRC polynomial division"
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">7. What should I improve tomorrow?</label>
          <input
            type="text"
            value={improvementTomorrow}
            onChange={e => setImprovementTomorrow(e.target.value)}
            placeholder="Prioritize DSA first thing in the morning, start timer promptly..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all"
        >
          Save Daily Reflection
        </button>
      </form>
    </Modal>
  );
};
