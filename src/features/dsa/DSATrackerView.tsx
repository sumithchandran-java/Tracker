import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { DSAProblem, DSADifficulty, DSAStatus } from '../../types';
import {
  Code2,
  ExternalLink,
  Plus,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Award
} from 'lucide-react';

export const DSATrackerView: React.FC = () => {
  const { dsaProblems, updateDSAProblem, addDSAProblem, deleteDSAProblem } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Edit / Add Modal
  const [editingProblem, setEditingProblem] = useState<DSAProblem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New problem form state
  const [newName, setNewName] = useState('');
  const [newTopic, setNewTopic] = useState('Arrays & Hashing');
  const [newDifficulty, setNewDifficulty] = useState<DSADifficulty>('Medium');
  const [newUrl, setNewUrl] = useState('');
  const [newPlatform, setNewPlatform] = useState<'LeetCode' | 'GFG' | 'HackerRank' | 'CodeChef' | 'Other'>('LeetCode');
  const [newApproach, setNewApproach] = useState('');
  const [newTimeComp, setNewTimeComp] = useState('O(n)');
  const [newSpaceComp, setNewSpaceComp] = useState('O(1)');

  const todayStr = new Date().toISOString().split('T')[0];

  // Topics list
  const topics = [
    'All',
    'Arrays & Hashing',
    'Sliding Window & Two Pointers',
    'Binary Search',
    'Stack & Monotonic Stack',
    'Linked Lists',
    'Binary Trees',
    'Heap & Priority Queue',
    'Greedy Algorithms',
    'Backtracking',
    'Graph BFS & DFS',
    'Topological Sort',
    'Shortest Path Algorithms',
    '1D Dynamic Programming',
    '2D Dynamic Programming',
    'Knapsack DP',
    'String Dynamic Programming',
    'Grid DP'
  ];

  // Filter problems
  const filteredProblems = dsaProblems.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.approach.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = selectedTopic === 'All' || p.topic.toLowerCase().includes(selectedTopic.toLowerCase());
    const matchesDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    return matchesSearch && matchesTopic && matchesDiff && matchesStatus;
  });

  const totalCount = dsaProblems.length;
  const solvedCount = dsaProblems.filter(p => p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered').length;
  const independentCount = dsaProblems.filter(p => p.status === 'Solved Independently' || p.solvedIndependently).length;
  const independentPercentage = solvedCount > 0 ? Math.round((independentCount / solvedCount) * 100) : 0;
  const revisionDueCount = dsaProblems.filter(p => (p.nextRevisionDate && p.nextRevisionDate <= todayStr) || p.status === 'Needs Revision').length;

  const handleCreateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    await addDSAProblem({
      name: newName.trim(),
      topic: newTopic,
      difficulty: newDifficulty,
      platform: newPlatform,
      url: newUrl.trim() || 'https://leetcode.com',
      status: 'Not Started',
      solvedIndependently: false,
      usedHints: false,
      viewedSolution: false,
      approach: newApproach.trim(),
      timeComplexity: newTimeComp.trim() || 'O(n)',
      spaceComplexity: newSpaceComp.trim() || 'O(1)',
      mistakes: '',
      notes: '',
      attemptedDate: null,
      solvedDate: null,
      timeSpentMinutes: 0,
      nextRevisionDate: null,
      revisionInterval: 1
    });

    setNewName('');
    setNewApproach('');
    setNewUrl('');
    setIsAddModalOpen(false);
  };

  const handleUpdateProblem = async (prob: DSAProblem) => {
    await updateDSAProblem(prob);
    if (editingProblem && editingProblem.id === prob.id) {
      setEditingProblem(prob);
    }
  };

  const setRevisionSchedule = async (prob: DSAProblem, daysLater: number) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + daysLater);
    const dateStr = nextDate.toISOString().split('T')[0];

    await handleUpdateProblem({
      ...prob,
      nextRevisionDate: dateStr,
      revisionInterval: daysLater,
      status: prob.status === 'Not Started' ? 'Solved' : prob.status
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 mb-1">
            <span>Product & FAANG Interview Preparation</span>
            <span>•</span>
            <span>Primary Language: Java</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            DSA Problem Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {solvedCount} of {totalCount} solved • <span className="text-emerald-400 font-semibold">{independentPercentage}% independent solves</span>
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all hover:scale-105"
        >
          <Plus size={16} />
          <span>Add Custom Problem</span>
        </button>
      </div>

      {/* 4 Summary Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Problems</span>
          <div className="text-xl font-bold text-white mt-1">{totalCount}</div>
          <span className="text-[10px] text-slate-500">In Curriculum</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Solved</span>
          <div className="text-xl font-bold text-blue-400 mt-1">{solvedCount}</div>
          <span className="text-[10px] text-slate-500">{Math.round((solvedCount / Math.max(1, totalCount)) * 100)}% coverage</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Independent Solves</span>
          <div className="text-xl font-bold text-emerald-400 mt-1">{independentCount}</div>
          <span className="text-[10px] text-slate-500">{independentPercentage}% of solved</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Revision Pending</span>
          <div className="text-xl font-bold text-amber-400 mt-1">{revisionDueCount}</div>
          <span className="text-[10px] text-slate-500">Due today or flagged</span>
        </Card>
      </div>

      {/* Search and Filters Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search problems by name, topic, or approach pattern..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Difficulty Filter */}
          <select
            value={selectedDifficulty}
            onChange={e => setSelectedDifficulty(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Attempted">Attempted</option>
            <option value="Solved">Solved</option>
            <option value="Solved Independently">Solved Independently</option>
            <option value="Needs Revision">Needs Revision</option>
            <option value="Mastered">Mastered</option>
          </select>
        </div>

        {/* Topic Horizontal Filter Scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {topics.map(t => (
            <button
              key={t}
              onClick={() => setSelectedTopic(t)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedTopic === t
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      {/* Problem Cards Table / Grid */}
      <div className="space-y-3">
        {filteredProblems.length === 0 ? (
          <Card className="p-8 text-center text-slate-400">
            <Code2 size={32} className="mx-auto text-slate-600 mb-2" />
            <h4 className="text-sm font-semibold">No problems match your query</h4>
            <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search terms.</p>
          </Card>
        ) : (
          filteredProblems.map(prob => {
            const isSolved = prob.status === 'Solved' || prob.status === 'Solved Independently' || prob.status === 'Mastered';
            const isDue = (prob.nextRevisionDate && prob.nextRevisionDate <= todayStr) || prob.status === 'Needs Revision';

            return (
              <Card
                key={prob.id}
                className={`p-4 transition-all ${
                  isSolved
                    ? 'bg-slate-950/70 border-slate-800/80'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Left Column: Problem details */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prob.difficulty === 'Easy'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : prob.difficulty === 'Medium'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">{prob.topic}</span>
                      <span className="text-xs text-slate-600">•</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400">
                        {prob.platform}
                      </span>
                      {isDue && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1">
                          <RotateCcw size={10} /> Revision Due
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white tracking-tight">
                        {prob.name}
                      </h3>
                      {prob.url && (
                        <a
                          href={prob.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-blue-400 transition-colors"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>

                    {prob.approach && (
                      <p className="text-xs text-slate-300 leading-relaxed font-mono text-[11px]">
                        Approach: {prob.approach}
                      </p>
                    )}

                    {/* Complexity badges */}
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-1">
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                        Time: {prob.timeComplexity}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                        Space: {prob.spaceComplexity}
                      </span>
                      {prob.solvedIndependently && (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <Award size={12} /> Independent Solve
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Status & Revision Actions */}
                  <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                    {/* Status Dropdown */}
                    <select
                      value={prob.status}
                      onChange={e => {
                        const newStatus = e.target.value as DSAStatus;
                        handleUpdateProblem({
                          ...prob,
                          status: newStatus,
                          solvedDate: (newStatus === 'Solved' || newStatus === 'Solved Independently' || newStatus === 'Mastered')
                            ? (prob.solvedDate || todayStr)
                            : null
                        });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        prob.status === 'Solved' || prob.status === 'Solved Independently'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : prob.status === 'Mastered'
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          : prob.status === 'Needs Revision'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Attempted">Attempted</option>
                      <option value="Solved">Solved</option>
                      <option value="Solved Independently">Solved Independently</option>
                      <option value="Needs Revision">Needs Revision</option>
                      <option value="Mastered">Mastered</option>
                    </select>

                    {/* Independent Toggle */}
                    <button
                      onClick={() => {
                        const nextVal = !prob.solvedIndependently;
                        handleUpdateProblem({
                          ...prob,
                          solvedIndependently: nextVal,
                          status: nextVal ? 'Solved Independently' : prob.status
                        });
                      }}
                      title="Solved without viewing solutions or hints"
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        prob.solvedIndependently
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Independent
                    </button>

                    {/* Spaced repetition schedule trigger */}
                    <div className="flex items-center gap-1">
                      <button
                        title="Schedule revision 1 day later"
                        onClick={() => setRevisionSchedule(prob, 1)}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 font-mono"
                      >
                        +1d
                      </button>
                      <button
                        title="Schedule revision 3 days later"
                        onClick={() => setRevisionSchedule(prob, 3)}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 font-mono"
                      >
                        +3d
                      </button>
                      <button
                        title="Schedule revision 7 days later"
                        onClick={() => setRevisionSchedule(prob, 7)}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 font-mono"
                      >
                        +7d
                      </button>
                    </div>

                    {/* Edit problem button */}
                    <button
                      onClick={() => setEditingProblem(prob)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Add Problem Modal */}
      {isAddModalOpen && (
        <Modal isOpen={true} onClose={() => setIsAddModalOpen(false)} title="Add DSA Problem" maxWidth="md">
          <form onSubmit={handleCreateProblem} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Problem Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="e.g. Trapping Rain Water"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Topic</label>
                <select
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                >
                  {topics.filter(t => t !== 'All').map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Difficulty</label>
                <select
                  value={newDifficulty}
                  onChange={e => setNewDifficulty(e.target.value as DSADifficulty)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Problem URL</label>
              <input
                type="url"
                value={newUrl}
                onChange={e => setNewUrl(e.target.value)}
                placeholder="https://leetcode.com/problems/..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Approach / Invariant</label>
              <textarea
                rows={3}
                value={newApproach}
                onChange={e => setNewApproach(e.target.value)}
                placeholder="Key data structure, pointer invariant, or recurrence formula..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Time Complexity</label>
                <input
                  type="text"
                  value={newTimeComp}
                  onChange={e => setNewTimeComp(e.target.value)}
                  placeholder="O(n)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Space Complexity</label>
                <input
                  type="text"
                  value={newSpaceComp}
                  onChange={e => setNewSpaceComp(e.target.value)}
                  placeholder="O(1)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all"
            >
              Add Problem
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Problem Modal */}
      {editingProblem && (
        <Modal isOpen={true} onClose={() => setEditingProblem(null)} title={`Edit: ${editingProblem.name}`} maxWidth="md">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Approach Notes</label>
              <textarea
                rows={3}
                value={editingProblem.approach}
                onChange={e => setEditingProblem({ ...editingProblem, approach: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Common Mistakes / Edge Cases</label>
              <textarea
                rows={2}
                value={editingProblem.mistakes || ''}
                onChange={e => setEditingProblem({ ...editingProblem, mistakes: e.target.value })}
                placeholder="What edge case caused a Wrong Answer or TLE?"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500 custom-scrollbar"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Time Complexity</label>
                <input
                  type="text"
                  value={editingProblem.timeComplexity}
                  onChange={e => setEditingProblem({ ...editingProblem, timeComplexity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Space Complexity</label>
                <input
                  type="text"
                  value={editingProblem.spaceComplexity}
                  onChange={e => setEditingProblem({ ...editingProblem, spaceComplexity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={async () => {
                  await deleteDSAProblem(editingProblem.id);
                  setEditingProblem(null);
                }}
                className="text-xs text-rose-400 hover:text-rose-300"
              >
                Delete Problem
              </button>
              <button
                onClick={async () => {
                  await handleUpdateProblem(editingProblem);
                  setEditingProblem(null);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
