import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import { AptitudeTopic, AptitudeTest } from '../../types';
import {
  Calculator,
  Plus,
  AlertTriangle,
  Clock,
  TrendingUp,
  FileCheck2,
  Trash2
} from 'lucide-react';

export const AptitudeTrackerView: React.FC = () => {
  const {
    aptitudeTopics,
    aptitudeTests,
    updateAptitudeTopic,
    addAptitudeTest,
    deleteAptitudeTest
  } = useData();

  const [activeCategory, setActiveCategory] = useState<'All' | 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability'>('All');
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<AptitudeTopic | null>(null);

  // New Test State
  const [testName, setTestName] = useState('');
  const [testCategory, setTestCategory] = useState('Mixed Aptitude');
  const [totalQuestions, setTotalQuestions] = useState(30);
  const [correctCount, setCorrectCount] = useState(24);
  const [timeSpent, setTimeSpent] = useState(35);
  const [testNotes, setTestNotes] = useState('');

  const filteredTopics = activeCategory === 'All'
    ? aptitudeTopics
    : aptitudeTopics.filter(t => t.category === activeCategory);

  const totalAttempted = aptitudeTopics.reduce((acc, t) => acc + t.questionsAttempted, 0) +
    aptitudeTests.reduce((acc, t) => acc + t.totalQuestions, 0);

  const totalCorrect = aptitudeTopics.reduce((acc, t) => acc + t.correctAnswers, 0) +
    aptitudeTests.reduce((acc, t) => acc + t.correct, 0);

  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  // Weak topics: accuracy < 70% with at least 5 attempted questions
  const weakTopics = aptitudeTopics.filter(t => t.questionsAttempted >= 5 && t.accuracy < 70);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim()) return;

    const correct = Number(correctCount);
    const total = Number(totalQuestions);
    const incorrect = Math.max(0, total - correct);
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const score = correct; // Or negative marking score

    await addAptitudeTest({
      name: testName.trim(),
      date: new Date().toISOString().split('T')[0],
      category: testCategory,
      totalQuestions: total,
      correct,
      incorrect,
      timeSpentMinutes: Number(timeSpent),
      score,
      accuracy,
      notes: testNotes.trim()
    });

    setTestName('');
    setTestNotes('');
    setIsTestModalOpen(false);
  };

  const handleUpdateTopic = async (topic: AptitudeTopic, deltaAttempted: number, deltaCorrect: number) => {
    const attempted = Math.max(0, topic.questionsAttempted + deltaAttempted);
    const correct = Math.max(0, Math.min(attempted, topic.correctAnswers + deltaCorrect));
    const incorrect = Math.max(0, attempted - correct);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    await updateAptitudeTopic({
      ...topic,
      questionsAttempted: attempted,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      accuracy,
      lastPracticedDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <span>Quantitative • Logical • Verbal Syllabus</span>
            <span>•</span>
            <span>Daily: 1 Hour</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Aptitude Tracker & Mock Tests
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {totalAttempted} questions practiced • Overall Accuracy: <span className="text-emerald-400 font-semibold">{overallAccuracy}%</span>
          </p>
        </div>

        <button
          onClick={() => setIsTestModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all hover:scale-105"
        >
          <Plus size={16} />
          <span>Log Mock Test</span>
        </button>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Attempted</span>
          <div className="text-xl font-bold text-white mt-1">{totalAttempted}</div>
          <span className="text-[10px] text-slate-500">Practice questions</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Correct Answers</span>
          <div className="text-xl font-bold text-emerald-400 mt-1">{totalCorrect}</div>
          <span className="text-[10px] text-slate-500">{overallAccuracy}% accuracy</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Tests Logged</span>
          <div className="text-xl font-bold text-blue-400 mt-1">{aptitudeTests.length}</div>
          <span className="text-[10px] text-slate-500">Full mock sessions</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Weak Topics</span>
          <div className="text-xl font-bold text-rose-400 mt-1">{weakTopics.length}</div>
          <span className="text-[10px] text-slate-500">Below 70% accuracy</span>
        </Card>
      </div>

      {/* Weak Topics Warning Alert */}
      {weakTopics.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-200">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-300 uppercase tracking-wider mb-2">
            <AlertTriangle size={16} />
            <span>Weak Topics Requiring Focused Practice</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {weakTopics.map(w => (
              <span
                key={w.id}
                className="px-2.5 py-1 rounded-xl bg-rose-950/60 border border-rose-500/30 text-xs font-medium text-rose-200"
              >
                {w.name}: <b className="text-rose-400">{w.accuracy}%</b> ({w.correctAnswers}/{w.questionsAttempted})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto max-w-full">
        {(['All', 'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability'] as const).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Topics Syllabus Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredTopics.map(topic => {
          const isWeak = topic.questionsAttempted >= 5 && topic.accuracy < 70;

          return (
            <Card
              key={topic.id}
              className={`p-4 transition-all ${
                isWeak
                  ? 'bg-rose-950/10 border-rose-500/30'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">
                    {topic.category.replace(' Aptitude', '')}
                  </span>
                  <h3 className="text-sm font-bold text-white tracking-tight mt-0.5">
                    {topic.name}
                  </h3>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    topic.questionsAttempted === 0
                      ? 'bg-slate-800 text-slate-400'
                      : topic.accuracy >= 80
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : topic.accuracy >= 65
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {topic.questionsAttempted === 0 ? 'Not Practiced' : `${topic.accuracy}%`}
                </span>
              </div>

              {/* Progress and numbers */}
              <div className="space-y-2 mt-3">
                <div className="flex justify-between items-center text-xs text-slate-300">
                  <span>Score: <b className="text-white">{topic.correctAnswers}</b> / {topic.questionsAttempted}</span>
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <Clock size={11} /> {topic.averageTimeSeconds}s avg
                  </span>
                </div>

                <ProgressBar
                  progress={topic.accuracy}
                  colorClass={topic.accuracy >= 75 ? 'bg-emerald-500' : topic.accuracy >= 60 ? 'bg-amber-500' : 'bg-rose-500'}
                  heightClass="h-1.5"
                />

                {/* Quick Add Practice Counters */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-[10px] text-slate-500 font-medium">Quick Practice:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleUpdateTopic(topic, 5, 4)}
                      className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] font-semibold text-slate-300 transition-colors"
                    >
                      +5 Qs
                    </button>
                    <button
                      onClick={() => handleUpdateTopic(topic, 10, 8)}
                      className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] font-semibold text-emerald-400 transition-colors"
                    >
                      +10 Qs
                    </button>
                    <button
                      onClick={() => setEditingTopic(topic)}
                      className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Tests History Section */}
      <div className="pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 size={18} className="text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Aptitude Mock Test History
            </h3>
          </div>
          <span className="text-xs text-slate-400">{aptitudeTests.length} tests recorded</span>
        </div>

        {aptitudeTests.length === 0 ? (
          <Card className="p-6 text-center text-slate-500 text-xs">
            No mock tests recorded yet. Click "Log Mock Test" to record full test performances.
          </Card>
        ) : (
          <div className="space-y-2.5">
            {aptitudeTests.map(test => (
              <Card key={test.id} className="p-3.5 bg-slate-900/80 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{test.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({test.date})</span>
                    <Badge size="sm">{test.category}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <span>Score: <b className="text-emerald-400">{test.correct}</b> / {test.totalQuestions}</span>
                    <span>•</span>
                    <span>Accuracy: <b className="text-blue-400">{test.accuracy}%</b></span>
                    <span>•</span>
                    <span>Time: {test.timeSpentMinutes} mins</span>
                  </div>
                  {test.notes && <p className="text-[11px] text-slate-400 font-mono">{test.notes}</p>}
                </div>

                <button
                  onClick={() => deleteAptitudeTest(test.id)}
                  className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Log Mock Test Modal */}
      {isTestModalOpen && (
        <Modal isOpen={true} onClose={() => setIsTestModalOpen(false)} title="Log Aptitude Mock Test" maxWidth="md">
          <form onSubmit={handleCreateTest} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Test Name</label>
              <input
                type="text"
                required
                value={testName}
                onChange={e => setTestName(e.target.value)}
                placeholder="e.g. Week 1 Placement Speed Mock"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Total Questions</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={totalQuestions}
                  onChange={e => setTotalQuestions(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Correct Answers</label>
                <input
                  type="number"
                  min={0}
                  max={totalQuestions}
                  required
                  value={correctCount}
                  onChange={e => setCorrectCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Time Spent (Minutes)</label>
              <input
                type="number"
                min={1}
                value={timeSpent}
                onChange={e => setTimeSpent(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Performance Notes & Weak Areas</label>
              <textarea
                rows={3}
                value={testNotes}
                onChange={e => setTestNotes(e.target.value)}
                placeholder="Questions missed on probability and seating arrangement..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500 custom-scrollbar"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all"
            >
              Save Test Score
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Topic Modal */}
      {editingTopic && (
        <Modal isOpen={true} onClose={() => setEditingTopic(null)} title={`Edit Topic: ${editingTopic.name}`} maxWidth="md">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Questions Attempted</label>
                <input
                  type="number"
                  min={0}
                  value={editingTopic.questionsAttempted}
                  onChange={e => setEditingTopic({ ...editingTopic, questionsAttempted: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Correct Answers</label>
                <input
                  type="number"
                  min={0}
                  value={editingTopic.correctAnswers}
                  onChange={e => setEditingTopic({ ...editingTopic, correctAnswers: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Weaknesses / Common Mistakes</label>
              <textarea
                rows={2}
                value={editingTopic.weaknesses || ''}
                onChange={e => setEditingTopic({ ...editingTopic, weaknesses: e.target.value })}
                placeholder="Specific recurring formulas or confusion points..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500 custom-scrollbar"
              />
            </div>

            <button
              onClick={async () => {
                const att = editingTopic.questionsAttempted;
                const corr = Math.min(att, editingTopic.correctAnswers);
                const acc = att > 0 ? Math.round((corr / att) * 100) : 0;
                await updateAptitudeTopic({
                  ...editingTopic,
                  correctAnswers: corr,
                  accuracy: acc
                });
                setEditingTopic(null);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Update Topic Stats
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
