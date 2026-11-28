import React from 'react';
import { useData } from '../../hooks/useData';
import {
  LayoutDashboard,
  CalendarCheck,
  Map,
  Code2,
  Calculator,
  Bot,
  GraduationCap,
  FolderGit2,
  Mic,
  RotateCcw,
  BookOpen,
  BarChart3,
  Settings
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'schedule'
  | 'roadmap'
  | 'dsa'
  | 'aptitude'
  | 'ai'
  | 'gate'
  | 'projects'
  | 'english'
  | 'revisions'
  | 'notes'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const { dsaProblems, aiTopics, gateTopics, backlog } = useData();

  // Overdue / revision pending count
  const todayStr = new Date().toISOString().split('T')[0];
  const revisionDueCount =
    dsaProblems.filter(p => (p.nextRevisionDate && p.nextRevisionDate <= todayStr) || p.status === 'Needs Revision').length +
    aiTopics.filter(a => (a.revisionDate && a.revisionDate <= todayStr) || a.status === 'needs_revision').length +
    gateTopics.filter(g => (g.revisionDate && g.revisionDate <= todayStr) || g.status === 'needs_revision').length;

  const backlogCount = backlog.filter(b => b.status === 'pending').length;

  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-blue-400' },
    { id: 'schedule', label: "Today's Schedule", icon: CalendarCheck, color: 'text-emerald-400' },
    { id: 'roadmap', label: '30-Day Roadmap', icon: Map, color: 'text-indigo-400' }
  ];

  const tracksNav = [
    { id: 'dsa', label: 'DSA Tracker', icon: Code2, color: 'text-blue-400', track: 'dsa' },
    { id: 'aptitude', label: 'Aptitude Tracker', icon: Calculator, color: 'text-emerald-400', track: 'aptitude' },
    { id: 'ai', label: 'AI Learning Roadmap', icon: Bot, color: 'text-purple-400', track: 'ai' },
    { id: 'gate', label: 'GATE Tracker', icon: GraduationCap, color: 'text-orange-400', track: 'gate' },
    { id: 'projects', label: 'AI Projects', icon: FolderGit2, color: 'text-pink-400', track: 'projects' },
    { id: 'english', label: 'English & Interviews', icon: Mic, color: 'text-cyan-400', track: 'english' }
  ];

  const toolsNav = [
    { id: 'revisions', label: 'Revision Center', icon: RotateCcw, color: 'text-amber-400', badge: revisionDueCount },
    { id: 'notes', label: 'Notes & Mistakes', icon: BookOpen, color: 'text-sky-400', badge: backlogCount > 0 ? `${backlogCount} BL` : undefined },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'text-purple-400' },
    { id: 'settings', label: 'Settings', icon: Settings, color: 'text-slate-400' }
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-slate-950 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] p-3 space-y-6 select-none">
      {/* Section 1: Overview */}
      <div>
        <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Preparation Core
        </div>
        <nav className="space-y-1">
          {mainNav.map(item => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? 'bg-blue-600/15 text-blue-400 font-semibold border border-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={active ? 'text-blue-400' : item.color} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Section 2: Preparation Tracks */}
      <div>
        <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Preparation Tracks
        </div>
        <nav className="space-y-1">
          {tracksNav.map(item => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? 'bg-slate-800 text-white font-semibold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={item.color} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Section 3: Performance & Settings */}
      <div className="pt-2">
        <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Review & Tools
        </div>
        <nav className="space-y-1">
          {toolsNav.map(item => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? 'bg-slate-800 text-white font-semibold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={item.color} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge !== 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom PWA / Help box */}
      <div className="mt-auto p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
        <p className="text-slate-400 font-medium leading-relaxed">
          Consistent preparation leads to career readiness.
        </p>
        <span className="text-[10px] text-blue-400 mt-1 inline-block font-mono">
          Ready for iPhone Safari
        </span>
      </div>
    </aside>
  );
};
