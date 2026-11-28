import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { NoteEntry, BacklogItem } from '../../types';
import {
  BookOpen,
  Plus,
  Search,
  Tag,
  Trash2,
  Calendar,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';

export const NotesMistakesView: React.FC = () => {
  const {
    notes,
    backlog,
    addNote,
    updateNote,
    deleteNote,
    updateBacklogItem,
    deleteBacklogItem,
    addTask
  } = useData();

  const [activeSection, setActiveSection] = useState<'journal' | 'backlog'>('journal');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Add / Edit Note Modal
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteEntry | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoteEntry['category']>('DSA Mistakes');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [relatedTopic, setRelatedTopic] = useState('');

  const categories = [
    'All',
    'DSA Mistakes',
    'Aptitude Mistakes',
    'AI Learning Notes',
    'GATE Notes',
    'English Mistakes',
    'Interview Feedback',
    'Daily Reflection'
  ];

  const filteredNotes = notes.filter(n => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || n.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tagArray = tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    if (editingNote) {
      await updateNote({
        ...editingNote,
        title: title.trim(),
        category,
        content: content.trim(),
        tags: tagArray,
        relatedTopic: relatedTopic.trim() || undefined
      });
      setEditingNote(null);
    } else {
      await addNote({
        title: title.trim(),
        category,
        content: content.trim(),
        date: new Date().toISOString().split('T')[0],
        tags: tagArray,
        relatedTopic: relatedTopic.trim() || undefined
      });
    }

    setTitle('');
    setContent('');
    setTags('');
    setRelatedTopic('');
    setIsNoteModalOpen(false);
  };

  const startEdit = (note: NoteEntry) => {
    setEditingNote(note);
    setTitle(note.title);
    setCategory(note.category);
    setContent(note.content);
    setTags(note.tags.join(', '));
    setRelatedTopic(note.relatedTopic || '');
    setIsNoteModalOpen(true);
  };

  // Re-inject backlog item to a specific day
  const handleRescheduleBacklog = async (item: BacklogItem, targetDay: number) => {
    await addTask({
      dayNumber: targetDay,
      track: item.track,
      title: item.topic,
      topic: item.topic,
      subtopics: ['Rescheduled from backlog'],
      description: `Backlog resolution: ${item.reason}`,
      learningObjectives: ['Complete deferred preparation item'],
      estimatedMinutes: item.estimatedDurationMinutes,
      actualMinutes: 0,
      priority: item.priority,
      status: 'not_started',
      notes: `Rescheduled from ${item.originalPlannedDate}`,
      resourceLinks: []
    });

    await updateBacklogItem({
      ...item,
      status: 'rescheduled',
      newPlannedDate: `Day ${targetDay}`
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 mb-1">
            <span>Engineering Mistake Log & Topic Backlog</span>
            <span>•</span>
            <span>Continuous Refinement</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Notes & Mistake Journal
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Document failure points, bug analysis, interview feedback, and deferred syllabus topics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveSection('journal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'journal'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mistakes & Notes ({notes.length})
            </button>
            <button
              onClick={() => setActiveSection('backlog')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'backlog'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Backlog System ({backlog.filter(b => b.status === 'pending').length})
            </button>
          </div>

          {activeSection === 'journal' && (
            <button
              onClick={() => {
                setEditingNote(null);
                setTitle('');
                setContent('');
                setTags('');
                setRelatedTopic('');
                setIsNoteModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/20 transition-all shrink-0"
            >
              <Plus size={16} />
              <span>New Entry</span>
            </button>
          )}
        </div>
      </div>

      {activeSection === 'journal' ? (
        <div className="space-y-4">
          {/* Search & Category Filter */}
          <Card className="p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search mistake notes by keyword, algorithm, or tag..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Card>

          {/* Notes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredNotes.length === 0 ? (
              <div className="col-span-full py-8 text-center text-slate-500 text-xs">
                No mistake notes found. Click "New Entry" to log a bug post-mortem or algorithmic learning.
              </div>
            ) : (
              filteredNotes.map(note => (
                <Card key={note.id} className="p-4 bg-slate-900/90 border-slate-800 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30">
                        {note.category}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{note.date}</span>
                    </div>

                    <h3 className="text-sm font-bold text-white tracking-tight">
                      {note.title}
                    </h3>

                    {note.relatedTopic && (
                      <span className="text-[11px] text-slate-400 block font-medium">
                        Topic: {note.relatedTopic}
                      </span>
                    )}

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono text-[11px] whitespace-pre-wrap">
                      {note.content}
                    </div>

                    {note.tags && note.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 pt-1">
                        {note.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-slate-950 text-[10px] text-sky-300 border border-slate-800 flex items-center gap-1 font-mono"
                          >
                            <Tag size={9} />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800/80">
                    <button
                      onClick={() => startEdit(note)}
                      className="text-xs text-sky-400 hover:underline"
                    >
                      Edit Note
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Backlog System View */
        <div className="space-y-4">
          <Card className="p-4 bg-slate-900 border-rose-500/20">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-300 uppercase tracking-wider mb-1">
              <AlertCircle size={15} />
              <span>Backlog Resilience Strategy</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Topics deferred during high-workload or minimum effort days are saved here. You can re-prioritize or inject them into upcoming study days without feeling overwhelmed.
            </p>
          </Card>

          <div className="space-y-3">
            {backlog.filter(b => b.status === 'pending').length === 0 ? (
              <Card className="p-8 text-center text-slate-400">
                <Layers size={32} className="mx-auto text-emerald-400 mb-2" />
                <h4 className="text-sm font-semibold text-white">Backlog is Empty!</h4>
                <p className="text-xs text-slate-400 mt-1">All scheduled topics are on track.</p>
              </Card>
            ) : (
              backlog
                .filter(b => b.status === 'pending')
                .map(item => (
                  <Card key={item.id} className="p-4 bg-slate-900/90 border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge track={item.track} size="sm">{item.track.toUpperCase()}</Badge>
                        <span className="text-xs font-bold text-white">{item.topic}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          (Est: {item.estimatedDurationMinutes}m)
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Reason: <span className="text-slate-300">{item.reason}</span> • Deferred on {item.originalPlannedDate}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400">Reschedule to:</span>
                        {[7, 14, 21, 28].map(day => (
                          <button
                            key={day}
                            onClick={() => handleRescheduleBacklog(item, day)}
                            className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-blue-400 font-semibold"
                          >
                            Day {day}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => deleteBacklogItem(item.id)}
                        className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </Card>
                ))
            )}
          </div>
        </div>
      )}

      {/* Note Edit / Add Modal */}
      {isNoteModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsNoteModalOpen(false)}
          title={editingNote ? 'Edit Mistake / Note' : 'New Mistake Journal Entry'}
          maxWidth="md"
        >
          <form onSubmit={handleSaveNote} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. In-place linked list reversal pointer loss bug"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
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
                <label className="block text-xs font-medium text-slate-300 mb-1">Related Topic / Problem</label>
                <input
                  type="text"
                  value={relatedTopic}
                  onChange={e => setRelatedTopic(e.target.value)}
                  placeholder="e.g. Reverse Linked List"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Content / Mistake Post-Mortem</label>
              <textarea
                required
                rows={5}
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Describe: 1) What went wrong, 2) Root cause, 3) Correct mental model or resolution pattern..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500 custom-scrollbar font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="pointers, memory, java, leetcode"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/20 transition-all"
            >
              {editingNote ? 'Save Changes' : 'Save Entry'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
