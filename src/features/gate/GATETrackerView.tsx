import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import { GATETopic } from '../../types';
import {
  GraduationCap,
  Star,
  CheckCircle2,
  Clock,
  RotateCcw,
  BookOpen,
  Edit3
} from 'lucide-react';

export const GATETrackerView: React.FC = () => {
  const { gateTopics, updateGATETopic } = useData();
  const [activeSubject, setActiveSubject] = useState<'All' | 'Operating System' | 'Computer Networks' | 'DBMS'>('All');
  const [editingTopic, setEditingTopic] = useState<GATETopic | null>(null);

  const filteredTopics = activeSubject === 'All'
    ? gateTopics
    : gateTopics.filter(t => t.subject === activeSubject);

  const totalTopics = gateTopics.length;
  const completedTopics = gateTopics.filter(t => t.status === 'completed').length;
  const totalPYQs = gateTopics.reduce((acc, t) => acc + t.pyqsAttempted, 0);
  const correctPYQs = gateTopics.reduce((acc, t) => acc + t.pyqsCorrect, 0);
  const overallAccuracy = totalPYQs > 0 ? Math.round((correctPYQs / totalPYQs) * 100) : 0;

  const handleUpdateTopicPYQs = async (topic: GATETopic, deltaAttempted: number, deltaCorrect: number) => {
    const attempted = Math.max(0, topic.pyqsAttempted + deltaAttempted);
    const correct = Math.max(0, Math.min(attempted, topic.pyqsCorrect + deltaCorrect));
    const incorrect = Math.max(0, attempted - correct);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    await updateGATETopic({
      ...topic,
      pyqsAttempted: attempted,
      pyqsCorrect: correct,
      pyqsIncorrect: incorrect,
      accuracy
    });
  };

  const handleStatusChange = async (topic: GATETopic, newStatus: any) => {
    await updateGATETopic({
      ...topic,
      status: newStatus
    });
  };

  const handleConfidenceChange = async (topic: GATETopic, confidence: number) => {
    await updateGATETopic({
      ...topic,
      confidence
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-orange-400 mb-1">
            <span>Operating Systems • Computer Networks • DBMS</span>
            <span>•</span>
            <span>GATE Core CS</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            GATE Core CS Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {completedTopics} of {totalTopics} topics mastered • {totalPYQs} PYQs solved • <span className="text-orange-400 font-semibold">{overallAccuracy}% PYQ Accuracy</span>
          </p>
        </div>

        <Badge variant="orange" size="md">
          OS • Networks • DBMS
        </Badge>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Core Topics</span>
          <div className="text-xl font-bold text-white mt-1">{totalTopics}</div>
          <span className="text-[10px] text-slate-500">Curated syllabus</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Mastered Topics</span>
          <div className="text-xl font-bold text-orange-400 mt-1">{completedTopics}</div>
          <span className="text-[10px] text-slate-500">{Math.round((completedTopics / Math.max(1, totalTopics)) * 100)}% coverage</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">GATE PYQs Solved</span>
          <div className="text-xl font-bold text-emerald-400 mt-1">{totalPYQs}</div>
          <span className="text-[10px] text-slate-500">{correctPYQs} correct answers</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">PYQ Accuracy</span>
          <div className="text-xl font-bold text-blue-400 mt-1">{overallAccuracy}%</div>
          <span className="text-[10px] text-slate-500">Weighted average</span>
        </Card>
      </div>

      {/* Subject Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto max-w-full">
        {(['All', 'Operating System', 'Computer Networks', 'DBMS'] as const).map(subj => (
          <button
            key={subj}
            onClick={() => setActiveSubject(subj)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubject === subj
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Topic Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredTopics.map(topic => {
          const isCompleted = topic.status === 'completed';

          return (
            <Card
              key={topic.id}
              className={`p-4 transition-all ${
                isCompleted
                  ? 'bg-slate-950/70 border-slate-800/80'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] text-orange-400 uppercase font-semibold tracking-wider">
                    {topic.subject}
                  </span>
                  <h3 className="text-sm font-bold text-white tracking-tight mt-0.5">
                    {topic.topicName}
                  </h3>
                </div>

                {/* Confidence Star Rating */}
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleConfidenceChange(topic, star)}
                      className="p-0.5 text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      <Star
                        size={13}
                        className={star <= topic.confidence ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Subtopics */}
              <div className="flex flex-wrap gap-1 my-2">
                {topic.subtopics.map((st, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-400 font-mono"
                  >
                    {st}
                  </span>
                ))}
              </div>

              {/* PYQ stats & progress bar */}
              <div className="space-y-2 mt-3 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between items-center text-xs text-slate-300">
                  <span>PYQs: <b className="text-white">{topic.pyqsCorrect}</b> / {topic.pyqsAttempted}</span>
                  <span className="font-semibold text-orange-400">
                    {topic.pyqsAttempted > 0 ? `${topic.accuracy}% accuracy` : '0 PYQs'}
                  </span>
                </div>

                <ProgressBar
                  progress={topic.accuracy}
                  colorClass={topic.accuracy >= 75 ? 'bg-orange-500' : 'bg-slate-600'}
                  heightClass="h-1.5"
                />

                {/* Status and Action Buttons */}
                <div className="flex items-center justify-between pt-2">
                  <select
                    value={topic.status}
                    onChange={e => handleStatusChange(topic, e.target.value)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      topic.status === 'completed'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : topic.status === 'needs_revision'
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="needs_revision">Needs Revision</option>
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleUpdateTopicPYQs(topic, 5, 4)}
                      className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 font-mono"
                    >
                      +5 PYQs
                    </button>
                    <button
                      onClick={() => setEditingTopic(topic)}
                      className="p-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400"
                    >
                      <Edit3 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Edit Topic Modal */}
      {editingTopic && (
        <Modal isOpen={true} onClose={() => setEditingTopic(null)} title={`Notes: ${editingTopic.topicName}`} maxWidth="md">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Study Notes / Important Formulas</label>
              <textarea
                rows={5}
                value={editingTopic.studyNotes || ''}
                onChange={e => setEditingTopic({ ...editingTopic, studyNotes: e.target.value })}
                placeholder="Formulas, time quantum rules, EMAT formulas, normal form shortcuts..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-orange-500 custom-scrollbar"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">PYQs Attempted</label>
                <input
                  type="number"
                  min={0}
                  value={editingTopic.pyqsAttempted}
                  onChange={e => setEditingTopic({ ...editingTopic, pyqsAttempted: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">PYQs Correct</label>
                <input
                  type="number"
                  min={0}
                  value={editingTopic.pyqsCorrect}
                  onChange={e => setEditingTopic({ ...editingTopic, pyqsCorrect: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <button
              onClick={async () => {
                const att = editingTopic.pyqsAttempted;
                const corr = Math.min(att, editingTopic.pyqsCorrect);
                const acc = att > 0 ? Math.round((corr / att) * 100) : 0;
                await updateGATETopic({
                  ...editingTopic,
                  pyqsCorrect: corr,
                  accuracy: acc
                });
                setEditingTopic(null);
              }}
              className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold"
            >
              Save GATE Topic
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
