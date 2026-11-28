import React, { useState } from 'react';
import { DataProvider, useData } from './hooks/useData';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { QuickAddModal } from './components/layout/QuickAddModal';
import { FocusTimerModal } from './features/timer/FocusTimerModal';
import { DailyReviewModal } from './features/reviews/DailyReviewModal';
import { WeeklyReviewModal } from './features/reviews/WeeklyReviewModal';

import { DashboardView } from './features/dashboard/DashboardView';
import { ScheduleView } from './features/schedule/ScheduleView';
import { RoadmapView } from './features/roadmap/RoadmapView';
import { DSATrackerView } from './features/dsa/DSATrackerView';
import { AptitudeTrackerView } from './features/aptitude/AptitudeTrackerView';
import { AILearningView } from './features/ai/AILearningView';
import { GATETrackerView } from './features/gate/GATETrackerView';
import { ProjectsView } from './features/projects/ProjectsView';
import { EnglishTrackerView } from './features/english/EnglishTrackerView';
import { RevisionCenterView } from './features/revisions/RevisionCenterView';
import { NotesMistakesView } from './features/notes/NotesMistakesView';
import { AnalyticsView } from './features/analytics/AnalyticsView';
import { SettingsView } from './features/settings/SettingsView';
import { TrackType } from './types';

const MainAppContent: React.FC = () => {
  const { isLoading } = useData();
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [scheduleDay, setScheduleDay] = useState<number | undefined>(undefined);

  // Modals state
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [timerTrack, setTimerTrack] = useState<TrackType>('dsa');
  const [timerTaskTitle, setTimerTaskTitle] = useState('');

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isDailyReviewOpen, setIsDailyReviewOpen] = useState(false);
  const [weeklyReviewWeek, setWeeklyReviewWeek] = useState<number | null>(null);

  const handleOpenTimerWithTask = (track: TrackType, title: string) => {
    setTimerTrack(track);
    setTimerTaskTitle(title);
    setIsTimerOpen(true);
  };

  const handleNavigateToScheduleDay = (dayNum: number) => {
    setScheduleDay(dayNum);
    setCurrentTab('schedule');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 animate-pulse flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-7 h-7 text-white fill-current">
            <path d="M12 2L2 22l10-4 10 4L12 2z" />
          </svg>
        </div>
        <p className="text-sm font-semibold tracking-wider text-slate-300">PREPPILOT ENGINE INITIALIZING...</p>
        <span className="text-xs text-slate-500">Loading persistent 30-day curriculum</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Sticky Header */}
      <Navbar
        onOpenTimer={() => {
          setTimerTrack('dsa');
          setTimerTaskTitle('');
          setIsTimerOpen(true);
        }}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenDailyReview={() => setIsDailyReviewOpen(true)}
      />

      {/* Main Container */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar (hidden on mobile) */}
        <div className="hidden md:block">
          <Sidebar currentTab={currentTab} onSelectTab={setCurrentTab} />
        </div>

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto w-full max-w-full">
          {currentTab === 'dashboard' && (
            <DashboardView
              onNavigate={setCurrentTab}
              onOpenTimer={() => setIsTimerOpen(true)}
              onOpenDailyReview={() => setIsDailyReviewOpen(true)}
              onOpenWeeklyReview={(week) => setWeeklyReviewWeek(week)}
            />
          )}

          {currentTab === 'schedule' && (
            <ScheduleView
              initialDay={scheduleDay}
              onOpenTimerWithTask={handleOpenTimerWithTask}
              onOpenDailyReview={() => setIsDailyReviewOpen(true)}
            />
          )}

          {currentTab === 'roadmap' && (
            <RoadmapView
              onNavigateToDay={handleNavigateToScheduleDay}
              onOpenWeeklyReview={(week) => setWeeklyReviewWeek(week)}
            />
          )}

          {currentTab === 'dsa' && <DSATrackerView />}
          {currentTab === 'aptitude' && <AptitudeTrackerView />}
          {currentTab === 'ai' && <AILearningView />}
          {currentTab === 'gate' && <GATETrackerView />}
          {currentTab === 'projects' && <ProjectsView />}
          {currentTab === 'english' && <EnglishTrackerView />}
          {currentTab === 'revisions' && <RevisionCenterView />}
          {currentTab === 'notes' && <NotesMistakesView />}
          {currentTab === 'analytics' && <AnalyticsView />}
          {currentTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation (iPhone touch friendly) */}
      <MobileNav currentTab={currentTab} onSelectTab={setCurrentTab} />

      {/* Global Modals */}
      <FocusTimerModal
        isOpen={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        initialTrack={timerTrack}
        initialTaskTitle={timerTaskTitle}
      />

      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
      />

      <DailyReviewModal
        isOpen={isDailyReviewOpen}
        onClose={() => setIsDailyReviewOpen(false)}
      />

      {weeklyReviewWeek && (
        <WeeklyReviewModal
          isOpen={true}
          onClose={() => setWeeklyReviewWeek(null)}
          weekNumber={weeklyReviewWeek}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <DataProvider>
      <MainAppContent />
    </DataProvider>
  );
}
