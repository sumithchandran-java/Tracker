import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import { AITopic } from '../../types';
import {
  Bot,
  Star,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
  Terminal,
  HelpCircle
} from 'lucide-react';

export const AILearningView: React.FC = () => {
  const { aiTopics, updateAITopic } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<number>(0); // 0 = all
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<AITopic | null>(null);

  const filteredTopics = aiTopics.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subtopics.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSection = selectedSection === 0 || t.sectionNumber === selectedSection;
    return matchesSearch && matchesSection;
  });

  const completedCount = aiTopics.filter(t => t.status === 'completed').length;
  const averageConfidence = aiTopics.length > 0
    ? (aiTopics.reduce((acc, t) => acc + t.confidence, 0) / aiTopics.length).toFixed(1)
    : '0.0';

  const toggleExpand = (id: string) => {
    setExpandedTopicId(prev => (prev === id ? null : id));
  };

  const handleStatusChange = async (topic: AITopic, newStatus: any) => {
    await updateAITopic({
      ...topic,
      status: newStatus,
      completedDate: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null
    });
  };

  const handleConfidenceChange = async (topic: AITopic, confidence: number) => {
    await updateAITopic({ ...topic, confidence });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 mb-1">
            <span>Fundamentals to Agentic AI & Security</span>
            <span>•</span>
            <span>15 Structured Sections</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            AI & Generative AI Roadmap
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {completedCount} of {aiTopics.length} sections mastered • Avg Confidence: <span className="text-purple-400 font-semibold">{averageConfidence} / 5</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="purple" size="md">
            LangGraph • RAG • Qdrant
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Sections</span>
          <div className="text-xl font-bold text-white mt-1">15</div>
          <span className="text-[10px] text-slate-500">Core AI Domains</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Completed</span>
          <div className="text-xl font-bold text-purple-400 mt-1">{completedCount}</div>
          <span className="text-[10px] text-slate-500">{Math.round((completedCount / Math.max(1, aiTopics.length)) * 100)}% progress</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Avg Confidence</span>
          <div className="text-xl font-bold text-amber-400 mt-1">{averageConfidence} ★</div>
          <span className="text-[10px] text-slate-500">Scale of 1 to 5</span>
        </Card>
        <Card className="p-4 bg-slate-900/80">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Key Frameworks</span>
          <div className="text-xl font-bold text-blue-400 mt-1">LCEL & Graph</div>
          <span className="text-[10px] text-slate-500">Stateful Agents</span>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search AI concepts (e.g. self-attention, HNSW, LangGraph state, prompt injection)..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Section Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <button
            onClick={() => setSelectedSection(0)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedSection === 0
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All 15 Sections
          </button>
          {aiTopics.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedSection(t.sectionNumber)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSection === t.sectionNumber
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Sec {t.sectionNumber}: {t.sectionTitle}
            </button>
          ))}
        </div>
      </Card>

      {/* Topics Accordion List */}
      <div className="space-y-3.5">
        {filteredTopics.map(topic => {
          const isExpanded = expandedTopicId === topic.id;
          const isCompleted = topic.status === 'completed';

          return (
            <Card
              key={topic.id}
              className={`p-4 transition-all ${
                isCompleted
                  ? 'bg-slate-950/70 border-slate-800/80'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 mt-0.5 shrink-0">
                    <Bot size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">
                        Section {topic.sectionNumber} • {topic.sectionTitle}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white tracking-tight mt-0.5">
                      {topic.title}
                    </h3>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {/* Star Rating */}
                  <div className="flex items-center gap-0.5" title={`Confidence: ${topic.confidence}/5`}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleConfidenceChange(topic, star)}
                        className="p-0.5 text-slate-500 hover:text-amber-400 transition-colors"
                      >
                        <Star
                          size={14}
                          className={star <= topic.confidence ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={topic.status}
                    onChange={e => handleStatusChange(topic, e.target.value)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      topic.status === 'completed'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : topic.status === 'in_progress'
                        ? 'bg-blue-500/15 border-blue-500/30 text-blue-400'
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

                  {/* Expand button */}
                  <button
                    onClick={() => toggleExpand(topic.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                </div>
              </div>

              {/* Subtopics preview pill list */}
              <div className="flex flex-wrap gap-1.5 mt-2.5 pl-0 sm:pl-11">
                {topic.subtopics.map((st, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[10px] text-slate-400 font-medium"
                  >
                    {st}
                  </span>
                ))}
              </div>

              {/* Expanded details: Practical exercise, Interview Questions, Notes */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-800/80 pl-0 sm:pl-11 space-y-3.5 animate-in fade-in duration-200">
                  {/* Practical exercise */}
                  {topic.practicalExercise && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                      <div className="flex items-center gap-1.5 text-purple-400 font-semibold mb-1">
                        <Terminal size={14} />
                        <span>Practical Exercise</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed font-mono text-[11px]">
                        {topic.practicalExercise}
                      </p>
                    </div>
                  )}

                  {/* Interview Questions */}
                  {topic.interviewQuestions && topic.interviewQuestions.length > 0 && (
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                      <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-2">
                        <HelpCircle size={14} />
                        <span>High-Frequency Interview Questions</span>
                      </div>
                      <ul className="space-y-1.5">
                        {topic.interviewQuestions.map((q, i) => (
                          <li key={i} className="flex items-start gap-2 text-slate-300 text-[11px]">
                            <span className="text-amber-500 font-bold shrink-0">Q{i + 1}:</span>
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Notes / Edit */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-400 font-medium">Study Notes</span>
                      <button
                        onClick={() => setEditingTopic(topic)}
                        className="text-purple-400 hover:underline text-[11px]"
                      >
                        Edit Notes
                      </button>
                    </div>
                    {topic.notes ? (
                      <p className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
                        {topic.notes}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No notes recorded yet. Click Edit Notes to add your insights.</p>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Edit Notes Modal */}
      {editingTopic && (
        <Modal isOpen={true} onClose={() => setEditingTopic(null)} title={`Notes: ${editingTopic.title}`} maxWidth="md">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Conceptual Notes</label>
              <textarea
                rows={5}
                value={editingTopic.notes || ''}
                onChange={e => setEditingTopic({ ...editingTopic, notes: e.target.value })}
                placeholder="Key takeaways, mathematical formulation, practical nuances..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500 custom-scrollbar"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Resource URL</label>
              <input
                type="url"
                value={editingTopic.resourceUrl || ''}
                onChange={e => setEditingTopic({ ...editingTopic, resourceUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500"
              />
            </div>

            <button
              onClick={async () => {
                await updateAITopic(editingTopic);
                setEditingTopic(null);
              }}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
            >
              Save Notes
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
