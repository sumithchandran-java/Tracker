import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useData } from '../../hooks/useData';
import { DSADifficulty, TrackType } from '../../types';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose }) => {
  const { addDSAProblem, addNote, addTask, currentDay } = useData();
  const [activeTab, setActiveTab] = useState<'dsa' | 'note' | 'task'>('dsa');

  // DSA State
  const [dsaName, setDsaName] = useState('');
  const [dsaTopic, setDsaTopic] = useState('Arrays & Hashing');
  const [dsaDifficulty, setDsaDifficulty] = useState<DSADifficulty>('Medium');
  const [dsaUrl, setDsaUrl] = useState('');
  const [dsaApproach, setDsaApproach] = useState('');

  // Note State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<'DSA Mistakes' | 'Aptitude Mistakes' | 'AI Learning Notes' | 'GATE Notes' | 'Daily Reflection'>('DSA Mistakes');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');

  // Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskTrack, setTaskTrack] = useState<TrackType>('dsa');
  const [taskDay, setTaskDay] = useState(currentDay);
  const [taskMinutes, setTaskMinutes] = useState(60);

  const handleSaveDSA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsaName.trim()) return;
    await addDSAProblem({
      name: dsaName.trim(),
      topic: dsaTopic,
      difficulty: dsaDifficulty,
      platform: dsaUrl.includes('leetcode') ? 'LeetCode' : 'GFG',
      url: dsaUrl.trim() || 'https://leetcode.com',
      status: 'Not Started',
      solvedIndependently: false,
      usedHints: false,
      viewedSolution: false,
      approach: dsaApproach.trim(),
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      mistakes: '',
      notes: '',
      attemptedDate: null,
      solvedDate: null,
      timeSpentMinutes: 0,
      nextRevisionDate: null,
      revisionInterval: 1
    });
    setDsaName('');
    setDsaApproach('');
    setDsaUrl('');
    onClose();
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    await addNote({
      title: noteTitle.trim(),
      category: noteCategory,
      content: noteContent.trim(),
      date: new Date().toISOString().split('T')[0],
      tags: noteTags.split(',').map(t => t.trim()).filter(Boolean)
    });
    setNoteTitle('');
    setNoteContent('');
    setNoteTags('');
    onClose();
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await addTask({
      dayNumber: Number(taskDay),
      track: taskTrack,
      title: taskTitle.trim(),
      topic: taskTitle.trim(),
      subtopics: ['Custom objective'],
      description: 'Custom added objective for Day ' + taskDay,
      learningObjectives: ['Complete custom preparation task'],
      estimatedMinutes: Number(taskMinutes),
      actualMinutes: 0,
      priority: 'high',
      status: 'not_started',
      notes: '',
      resourceLinks: []
    });
    setTaskTitle('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Quick Add to PrepPilot" maxWidth="md">
      {/* Tab selection */}
      <div className="flex rounded-xl bg-slate-950 p-1 mb-5 border border-slate-800">
        <button
          onClick={() => setActiveTab('dsa')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'dsa' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          DSA Problem
        </button>
        <button
          onClick={() => setActiveTab('note')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'note' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          Mistake Note
        </button>
        <button
          onClick={() => setActiveTab('task')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'task' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          Custom Task
        </button>
      </div>

      {activeTab === 'dsa' && (
        <form onSubmit={handleSaveDSA} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Problem Name</label>
            <input
              type="text"
              required
              value={dsaName}
              onChange={e => setDsaName(e.target.value)}
              placeholder="e.g. Trapping Rain Water"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Topic</label>
              <select
                value={dsaTopic}
                onChange={e => setDsaTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              >
                <option>Arrays & Hashing</option>
                <option>Two Pointers & Sliding Window</option>
                <option>Binary Search</option>
                <option>Stack & Queue</option>
                <option>Linked Lists</option>
                <option>Binary Trees</option>
                <option>Heap & Priority Queue</option>
                <option>Greedy Algorithms</option>
                <option>Backtracking</option>
                <option>Graph BFS & DFS</option>
                <option>Topological Sort</option>
                <option>Dynamic Programming</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Difficulty</label>
              <select
                value={dsaDifficulty}
                onChange={e => setDsaDifficulty(e.target.value as DSADifficulty)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Problem URL</label>
            <input
              type="url"
              value={dsaUrl}
              onChange={e => setDsaUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Key Approach / Intuition</label>
            <textarea
              value={dsaApproach}
              onChange={e => setDsaApproach(e.target.value)}
              placeholder="Two pointers with leftMax and rightMax bounds..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            Add DSA Problem
          </button>
        </form>
      )}

      {activeTab === 'note' && (
        <form onSubmit={handleSaveNote} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
            <input
              type="text"
              required
              value={noteTitle}
              onChange={e => setNoteTitle(e.target.value)}
              placeholder="e.g. Off-by-one error in binary search bounds"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
            <select
              value={noteCategory}
              onChange={e => setNoteCategory(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500"
            >
              <option>DSA Mistakes</option>
              <option>Aptitude Mistakes</option>
              <option>AI Learning Notes</option>
              <option>GATE Notes</option>
              <option>English Mistakes</option>
              <option>Interview Feedback</option>
              <option>Daily Reflection</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Content / Mistake Analysis</label>
            <textarea
              required
              value={noteContent}
              onChange={e => setNoteContent(e.target.value)}
              placeholder="Explain the mistake and the correct resolution..."
              rows={4}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500 custom-scrollbar"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={noteTags}
              onChange={e => setNoteTags(e.target.value)}
              placeholder="binary-search, overflow, edge-case"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors"
          >
            Save Mistake Note
          </button>
        </form>
      )}

      {activeTab === 'task' && (
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={e => setTaskTitle(e.target.value)}
              placeholder="e.g. Practice 10 Medium recursion questions"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Track</label>
              <select
                value={taskTrack}
                onChange={e => setTaskTrack(e.target.value as TrackType)}
                className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="dsa">DSA</option>
                <option value="aptitude">Aptitude</option>
                <option value="ai">AI</option>
                <option value="gate">GATE</option>
                <option value="english">English</option>
                <option value="projects">Projects</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Day (1-30)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={taskDay}
                onChange={e => setTaskDay(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Est. Mins</label>
              <input
                type="number"
                min={15}
                step={15}
                value={taskMinutes}
                onChange={e => setTaskMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            Add Curriculum Task
          </button>
        </form>
      )}
    </Modal>
  );
};
