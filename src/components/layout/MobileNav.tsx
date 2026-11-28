import React, { useState } from 'react';
import { NavTab } from './Sidebar';
import { useData } from '../../hooks/useData';
import {
  LayoutDashboard,
  CalendarCheck,
  Map,
  Compass,
  MoreHorizontal,
  Code2,
  Calculator,
  Bot,
  GraduationCap,
  FolderGit2,
  Mic,
  RotateCcw,
  BookOpen,
  BarChart3,
  Settings,
  X
} from 'lucide-react';

interface MobileNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab, onSelectTab }) => {
  const [showTracksSheet, setShowTracksSheet] = useState(false);
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const { dsaProblems, aiTopics, gateTopics } = useData();

  const todayStr = new Date().toISOString().split('T')[0];
  const revisionDueCount =
    dsaProblems.filter(p => (p.nextRevisionDate && p.nextRevisionDate <= todayStr) || p.status === 'Needs Revision').length +
    aiTopics.filter(a => (a.revisionDate && a.revisionDate <= todayStr) || a.status === 'needs_revision').length +
    gateTopics.filter(g => (g.revisionDate && g.revisionDate <= todayStr) || g.status === 'needs_revision').length;

  const isTrackActive = ['dsa', 'aptitude', 'ai', 'gate', 'projects', 'english'].includes(currentTab);
  const isMoreActive = ['revisions', 'notes', 'analytics', 'settings'].includes(currentTab);

  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setShowTracksSheet(false);
    setShowMoreSheet(false);
  };

  return (
    <>
      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 pb-safe">
        <div className="grid grid-cols-5 h-16 items-center px-2">
          {/* Dashboard */}
          <button
            onClick={() => handleSelect('dashboard')}
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              currentTab === 'dashboard' ? 'text-blue-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px] mt-1">Dashboard</span>
          </button>

          {/* Schedule */}
          <button
            onClick={() => handleSelect('schedule')}
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              currentTab === 'schedule' ? 'text-emerald-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <CalendarCheck size={20} />
            <span className="text-[10px] mt-1">Schedule</span>
          </button>

          {/* Roadmap */}
          <button
            onClick={() => handleSelect('roadmap')}
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              currentTab === 'roadmap' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Map size={20} />
            <span className="text-[10px] mt-1">Roadmap</span>
          </button>

          {/* Tracks Sheet Trigger */}
          <button
            onClick={() => {
              setShowTracksSheet(true);
              setShowMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              isTrackActive ? 'text-purple-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Compass size={20} />
            <span className="text-[10px] mt-1">Tracks</span>
          </button>

          {/* More Sheet Trigger */}
          <button
            onClick={() => {
              setShowMoreSheet(true);
              setShowTracksSheet(false);
            }}
            className={`relative flex flex-col items-center justify-center py-1 transition-colors ${
              isMoreActive ? 'text-amber-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <MoreHorizontal size={20} />
            <span className="text-[10px] mt-1">More</span>
            {revisionDueCount > 0 && (
              <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>
        </div>
      </div>

      {/* Tracks Bottom Sheet Modal */}
      {showTracksSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setShowTracksSheet(false)} />
          <div className="relative w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 pb-safe z-10 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Preparation Tracks</h4>
              <button
                onClick={() => setShowTracksSheet(false)}
                className="p-1 rounded-full bg-slate-800 text-slate-400"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleSelect('dsa')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'dsa'
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <Code2 className="text-blue-400" size={20} />
                <span className="text-xs font-semibold">DSA Tracker</span>
              </button>

              <button
                onClick={() => handleSelect('aptitude')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'aptitude'
                    ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <Calculator className="text-emerald-400" size={20} />
                <span className="text-xs font-semibold">Aptitude</span>
              </button>

              <button
                onClick={() => handleSelect('ai')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'ai'
                    ? 'bg-purple-600/20 border-purple-500/40 text-purple-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <Bot className="text-purple-400" size={20} />
                <span className="text-xs font-semibold">AI Roadmap</span>
              </button>

              <button
                onClick={() => handleSelect('gate')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'gate'
                    ? 'bg-orange-600/20 border-orange-500/40 text-orange-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <GraduationCap className="text-orange-400" size={20} />
                <span className="text-xs font-semibold">GATE CS</span>
              </button>

              <button
                onClick={() => handleSelect('projects')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'projects'
                    ? 'bg-pink-600/20 border-pink-500/40 text-pink-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <FolderGit2 className="text-pink-400" size={20} />
                <span className="text-xs font-semibold">AI Projects</span>
              </button>

              <button
                onClick={() => handleSelect('english')}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                  currentTab === 'english'
                    ? 'bg-cyan-600/20 border-cyan-500/40 text-cyan-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-200'
                }`}
              >
                <Mic className="text-cyan-400" size={20} />
                <span className="text-xs font-semibold">English & HR</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* More Options Bottom Sheet Modal */}
      {showMoreSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setShowMoreSheet(false)} />
          <div className="relative w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 pb-safe z-10 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Review & Tools</h4>
              <button
                onClick={() => setShowMoreSheet(false)}
                className="p-1 rounded-full bg-slate-800 text-slate-400"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => handleSelect('revisions')}
                className="w-full p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-slate-200"
              >
                <div className="flex items-center gap-3">
                  <RotateCcw className="text-amber-400" size={18} />
                  <span className="text-xs font-medium">Revision Center</span>
                </div>
                {revisionDueCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300">
                    {revisionDueCount} due
                  </span>
                )}
              </button>

              <button
                onClick={() => handleSelect('notes')}
                className="w-full p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 text-slate-200"
              >
                <BookOpen className="text-sky-400" size={18} />
                <span className="text-xs font-medium">Notes & Mistake Journal</span>
              </button>

              <button
                onClick={() => handleSelect('analytics')}
                className="w-full p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 text-slate-200"
              >
                <BarChart3 className="text-purple-400" size={18} />
                <span className="text-xs font-medium">Analytics & Heatmaps</span>
              </button>

              <button
                onClick={() => handleSelect('settings')}
                className="w-full p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 text-slate-200"
              >
                <Settings className="text-slate-400" size={18} />
                <span className="text-xs font-medium">Settings & PWA Guide</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
