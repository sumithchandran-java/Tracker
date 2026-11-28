import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  CurriculumTask,
  DSAProblem,
  AptitudeTopic,
  AptitudeTest,
  AITopic,
  AIProject,
  GATETopic,
  EnglishActivity,
  StudySession,
  NoteEntry,
  DailyReview,
  BacklogItem,
  UserSettings
} from '../types';
import {
  getDB,
  getStoredSettings,
  saveStoredSettings,
  initializeDatabase,
  resetDatabaseToDefault
} from '../database/db';

interface DataContextType {
  tasks: CurriculumTask[];
  dsaProblems: DSAProblem[];
  aptitudeTopics: AptitudeTopic[];
  aptitudeTests: AptitudeTest[];
  aiTopics: AITopic[];
  aiProjects: AIProject[];
  gateTopics: GATETopic[];
  englishActivities: EnglishActivity[];
  studySessions: StudySession[];
  notes: NoteEntry[];
  dailyReviews: DailyReview[];
  backlog: BacklogItem[];
  settings: UserSettings;
  isLoading: boolean;
  currentDay: number;
  streak: {
    current: number;
    longest: number;
    activeDays: string[];
    isTodayCompleted: boolean;
  };
  stats: {
    overallCompletion: number;
    totalStudyHours: number;
    dsaSolvedCount: number;
    dsaIndependentCount: number;
    aptitudeAttemptedCount: number;
    aiCompletedCount: number;
    gateCompletedCount: number;
    projectsAverageProgress: number;
    totalTasksCompleted: number;
    totalTasksCount: number;
    readinessScore: number;
  };
  // Actions
  updateTask: (task: CurriculumTask) => Promise<void>;
  addTask: (task: Omit<CurriculumTask, 'id'>) => Promise<string>;
  deleteTask: (id: string) => Promise<void>;
  moveTaskToBacklog: (task: CurriculumTask, reason?: string) => Promise<void>;
  moveTaskToTomorrow: (task: CurriculumTask) => Promise<void>;
  rescheduleTask: (task: CurriculumTask, newDay: number) => Promise<void>;
  updateDSAProblem: (prob: DSAProblem) => Promise<void>;
  addDSAProblem: (prob: Omit<DSAProblem, 'id'>) => Promise<string>;
  deleteDSAProblem: (id: string) => Promise<void>;
  updateAptitudeTopic: (topic: AptitudeTopic) => Promise<void>;
  addAptitudeTest: (test: Omit<AptitudeTest, 'id'>) => Promise<string>;
  deleteAptitudeTest: (id: string) => Promise<void>;
  updateAITopic: (topic: AITopic) => Promise<void>;
  updateAIProject: (proj: AIProject) => Promise<void>;
  toggleAIProjectMilestone: (projectId: string, milestoneId: string) => Promise<void>;
  updateGATETopic: (topic: GATETopic) => Promise<void>;
  updateEnglishActivity: (activity: EnglishActivity) => Promise<void>;
  addEnglishActivity: (activity: Omit<EnglishActivity, 'id'>) => Promise<string>;
  addStudySession: (session: Omit<StudySession, 'id'>) => Promise<string>;
  addNote: (note: Omit<NoteEntry, 'id'>) => Promise<string>;
  updateNote: (note: NoteEntry) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  saveDailyReview: (review: Omit<DailyReview, 'id'>) => Promise<void>;
  updateBacklogItem: (item: BacklogItem) => Promise<void>;
  deleteBacklogItem: (id: string) => Promise<void>;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  resetAllData: () => Promise<void>;
  refreshAllData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<CurriculumTask[]>([]);
  const [dsaProblems, setDsaProblems] = useState<DSAProblem[]>([]);
  const [aptitudeTopics, setAptitudeTopics] = useState<AptitudeTopic[]>([]);
  const [aptitudeTests, setAptitudeTests] = useState<AptitudeTest[]>([]);
  const [aiTopics, setAiTopics] = useState<AITopic[]>([]);
  const [aiProjects, setAiProjects] = useState<AIProject[]>([]);
  const [gateTopics, setGateTopics] = useState<GATETopic[]>([]);
  const [englishActivities, setEnglishActivities] = useState<EnglishActivity[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [notes, setNotes] = useState<NoteEntry[]>([]);
  const [dailyReviews, setDailyReviews] = useState<DailyReview[]>([]);
  const [backlog, setBacklog] = useState<BacklogItem[]>([]);
  const [settings, setSettings] = useState<UserSettings>(getStoredSettings());
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      await initializeDatabase();
      const db = await getDB();

      const [
        loadedTasks,
        loadedDsa,
        loadedApt,
        loadedAptTests,
        loadedAi,
        loadedProjects,
        loadedGate,
        loadedEng,
        loadedSessions,
        loadedNotes,
        loadedReviews,
        loadedBacklog
      ] = await Promise.all([
        db.getAll('tasks'),
        db.getAll('dsaProblems'),
        db.getAll('aptitudeTopics'),
        db.getAll('aptitudeTests'),
        db.getAll('aiTopics'),
        db.getAll('aiProjects'),
        db.getAll('gateTopics'),
        db.getAll('englishActivities'),
        db.getAll('studySessions'),
        db.getAll('notes'),
        db.getAll('dailyReviews'),
        db.getAll('backlog')
      ]);

      setTasks(loadedTasks.sort((a, b) => a.dayNumber - b.dayNumber));
      setDsaProblems(loadedDsa);
      setAptitudeTopics(loadedApt);
      setAptitudeTests(loadedAptTests);
      setAiTopics(loadedAi.sort((a, b) => a.sectionNumber - b.sectionNumber));
      setAiProjects(loadedProjects);
      setGateTopics(loadedGate);
      setEnglishActivities(loadedEng);
      setStudySessions(loadedSessions);
      setNotes(loadedNotes);
      setDailyReviews(loadedReviews);
      setBacklog(loadedBacklog);
    } catch (e) {
      console.error('Error loading data from IndexedDB', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate current preparation day (1 to 30)
  const currentDay = useMemo(() => {
    if (!settings.startDate) return 1;
    const start = new Date(settings.startDate);
    start.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = today.getTime() - start.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, Math.min(30, diffDays));
  }, [settings.startDate]);

  // Calculate Streak
  const streak = useMemo(() => {
    const activeDates = new Set<string>();

    // Days with completed tasks
    tasks.forEach(t => {
      if (t.status === 'completed' && t.completedAt) {
        activeDates.add(t.completedAt.split('T')[0]);
      }
    });

    // Days with completed study sessions
    studySessions.forEach(s => {
      if (s.completed && s.startTime) {
        activeDates.add(s.startTime.split('T')[0]);
      }
    });

    // Days with daily reviews
    dailyReviews.forEach(r => {
      if (r.date) activeDates.add(r.date);
    });

    const activeList = Array.from(activeDates).sort();
    const todayStr = new Date().toISOString().split('T')[0];
    const isTodayCompleted = activeDates.has(todayStr);

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    // Check consecutive days backward from today/yesterday
    const checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    // If today is not completed yet, check starting from yesterday for active streak
    if (!activeDates.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (activeDates.has(checkDate.toISOString().split('T')[0])) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Longest streak calculation
    if (activeList.length > 0) {
      tempStreak = 1;
      longestStreak = 1;
      for (let i = 1; i < activeList.length; i++) {
        const prev = new Date(activeList[i - 1]);
        const curr = new Date(activeList[i]);
        const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
        if (Math.round(diff) === 1) {
          tempStreak++;
          if (tempStreak > longestStreak) longestStreak = tempStreak;
        } else if (Math.round(diff) > 1) {
          tempStreak = 1;
        }
      }
    }

    return {
      current: currentStreak,
      longest: Math.max(currentStreak, longestStreak),
      activeDays: activeList,
      isTodayCompleted
    };
  }, [tasks, studySessions, dailyReviews]);

  // Overall Statistics
  const stats = useMemo(() => {
    const totalTasksCount = tasks.length || 150;
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const totalTasksCompleted = completedTasks.length;
    const overallCompletion = Math.round((totalTasksCompleted / totalTasksCount) * 100);

    const totalSessionMinutes = studySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const completedTasksMinutes = tasks
      .filter(t => t.status === 'completed')
      .reduce((acc, t) => acc + (t.actualMinutes > 0 ? t.actualMinutes : t.estimatedMinutes), 0);
    const totalStudyHours = Number(((Math.max(totalSessionMinutes, completedTasksMinutes)) / 60).toFixed(1));

    const dsaSolved = dsaProblems.filter(p => p.status === 'Solved' || p.status === 'Solved Independently' || p.status === 'Mastered');
    const dsaIndependent = dsaProblems.filter(p => p.status === 'Solved Independently' || p.solvedIndependently);

    const totalAptitudeAttempted = aptitudeTopics.reduce((acc, a) => acc + a.questionsAttempted, 0) +
      aptitudeTests.reduce((acc, t) => acc + t.totalQuestions, 0);

    const aiCompleted = aiTopics.filter(t => t.status === 'completed').length;
    const gateCompleted = gateTopics.filter(t => t.status === 'completed').length;

    let projProgressSum = 0;
    aiProjects.forEach(p => {
      projProgressSum += p.progressPercentage || 0;
    });
    const projectsAverageProgress = aiProjects.length > 0 ? Math.round(projProgressSum / aiProjects.length) : 0;

    // Career Readiness Score Calculation (0-100)
    // Formula weighted: DSA 35%, AI 25%, GATE 20%, Aptitude 15%, English 5%
    const dsaFactor = Math.min(100, (dsaSolved.length / Math.max(1, dsaProblems.length)) * 100);
    const aiFactor = Math.min(100, (aiCompleted / Math.max(1, aiTopics.length)) * 50 + projectsAverageProgress * 0.5);
    const gateFactor = Math.min(100, (gateCompleted / Math.max(1, gateTopics.length)) * 100);
    const aptitudeAccuracy = aptitudeTopics.length > 0
      ? aptitudeTopics.reduce((acc, a) => acc + (a.accuracy || 0), 0) / aptitudeTopics.length
      : 0;
    const englishCompleted = englishActivities.filter(e => e.completed).length;
    const englishFactor = Math.min(100, (englishCompleted / Math.max(1, englishActivities.length)) * 100);

    const readinessScore = Math.round(
      dsaFactor * 0.35 +
      aiFactor * 0.25 +
      gateFactor * 0.20 +
      (aptitudeAccuracy || 50) * 0.15 +
      englishFactor * 0.05
    );

    return {
      overallCompletion,
      totalStudyHours,
      dsaSolvedCount: dsaSolved.length,
      dsaIndependentCount: dsaIndependent.length,
      aptitudeAttemptedCount: totalAptitudeAttempted,
      aiCompletedCount: aiCompleted,
      gateCompletedCount: gateCompleted,
      projectsAverageProgress,
      totalTasksCompleted,
      totalTasksCount,
      readinessScore: Math.min(100, Math.max(0, readinessScore))
    };
  }, [tasks, studySessions, dsaProblems, aptitudeTopics, aptitudeTests, aiTopics, gateTopics, aiProjects, englishActivities]);

  // Actions
  const updateTask = async (updatedTask: CurriculumTask) => {
    const db = await getDB();
    await db.put('tasks', updatedTask);
    setTasks(prev => prev.map(t => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const addTask = async (newTaskData: Omit<CurriculumTask, 'id'>) => {
    const db = await getDB();
    const id = `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const task: CurriculumTask = { ...newTaskData, id };
    await db.put('tasks', task);
    setTasks(prev => [...prev, task].sort((a, b) => a.dayNumber - b.dayNumber));
    return id;
  };

  const deleteTask = async (id: string) => {
    const db = await getDB();
    await db.delete('tasks', id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const moveTaskToBacklog = async (task: CurriculumTask, reason = 'Unfinished/Postponed') => {
    const db = await getDB();
    const backlogItem: BacklogItem = {
      id: `backlog-${Date.now()}`,
      taskId: task.id,
      topic: task.title,
      track: task.track,
      originalPlannedDate: new Date().toISOString().split('T')[0],
      newPlannedDate: null,
      priority: task.priority,
      estimatedDurationMinutes: task.estimatedMinutes,
      reason,
      status: 'pending'
    };
    await db.put('backlog', backlogItem);
    setBacklog(prev => [...prev, backlogItem]);

    // Mark task as skipped
    const updated = { ...task, status: 'skipped' as const };
    await updateTask(updated);
  };

  const moveTaskToTomorrow = async (task: CurriculumTask) => {
    const nextDay = Math.min(30, task.dayNumber + 1);
    const updated = { ...task, dayNumber: nextDay, status: 'not_started' as const };
    await updateTask(updated);
  };

  const rescheduleTask = async (task: CurriculumTask, newDay: number) => {
    const updated = { ...task, dayNumber: Math.max(1, Math.min(30, newDay)) };
    await updateTask(updated);
  };

  const updateDSAProblem = async (prob: DSAProblem) => {
    const db = await getDB();
    await db.put('dsaProblems', prob);
    setDsaProblems(prev => prev.map(p => (p.id === prob.id ? prob : p)));
  };

  const addDSAProblem = async (probData: Omit<DSAProblem, 'id'>) => {
    const db = await getDB();
    const id = `dsa-${Date.now()}`;
    const prob: DSAProblem = { ...probData, id };
    await db.put('dsaProblems', prob);
    setDsaProblems(prev => [prob, ...prev]);
    return id;
  };

  const deleteDSAProblem = async (id: string) => {
    const db = await getDB();
    await db.delete('dsaProblems', id);
    setDsaProblems(prev => prev.filter(p => p.id !== id));
  };

  const updateAptitudeTopic = async (topic: AptitudeTopic) => {
    const db = await getDB();
    await db.put('aptitudeTopics', topic);
    setAptitudeTopics(prev => prev.map(a => (a.id === topic.id ? topic : a)));
  };

  const addAptitudeTest = async (testData: Omit<AptitudeTest, 'id'>) => {
    const db = await getDB();
    const id = `test-${Date.now()}`;
    const test: AptitudeTest = { ...testData, id };
    await db.put('aptitudeTests', test);
    setAptitudeTests(prev => [test, ...prev]);
    return id;
  };

  const deleteAptitudeTest = async (id: string) => {
    const db = await getDB();
    await db.delete('aptitudeTests', id);
    setAptitudeTests(prev => prev.filter(t => t.id !== id));
  };

  const updateAITopic = async (topic: AITopic) => {
    const db = await getDB();
    await db.put('aiTopics', topic);
    setAiTopics(prev => prev.map(a => (a.id === topic.id ? topic : a)));
  };

  const updateAIProject = async (proj: AIProject) => {
    const db = await getDB();
    await db.put('aiProjects', proj);
    setAiProjects(prev => prev.map(p => (p.id === proj.id ? proj : p)));
  };

  const toggleAIProjectMilestone = async (projectId: string, milestoneId: string) => {
    const project = aiProjects.find(p => p.id === projectId);
    if (!project) return;

    const updatedMilestones = project.milestones.map(m => {
      if (m.id === milestoneId) {
        return {
          ...m,
          completed: !m.completed,
          completedDate: !m.completed ? new Date().toISOString() : null
        };
      }
      return m;
    });

    const completedCount = updatedMilestones.filter(m => m.completed).length;
    const progressPercentage = Math.round((completedCount / updatedMilestones.length) * 100);
    const status = progressPercentage === 100 ? 'completed' : progressPercentage > 0 ? 'in_progress' : 'not_started';

    const updatedProject: AIProject = {
      ...project,
      milestones: updatedMilestones,
      progressPercentage,
      status
    };

    await updateAIProject(updatedProject);
  };

  const updateGATETopic = async (topic: GATETopic) => {
    const db = await getDB();
    await db.put('gateTopics', topic);
    setGateTopics(prev => prev.map(g => (g.id === topic.id ? topic : g)));
  };

  const updateEnglishActivity = async (activity: EnglishActivity) => {
    const db = await getDB();
    await db.put('englishActivities', activity);
    setEnglishActivities(prev => prev.map(e => (e.id === activity.id ? activity : e)));
  };

  const addEnglishActivity = async (activityData: Omit<EnglishActivity, 'id'>) => {
    const db = await getDB();
    const id = `eng-${Date.now()}`;
    const activity: EnglishActivity = { ...activityData, id };
    await db.put('englishActivities', activity);
    setEnglishActivities(prev => [activity, ...prev]);
    return id;
  };

  const addStudySession = async (sessionData: Omit<StudySession, 'id'>) => {
    const db = await getDB();
    const id = `session-${Date.now()}`;
    const session: StudySession = { ...sessionData, id };
    await db.put('studySessions', session);
    setStudySessions(prev => [session, ...prev]);
    return id;
  };

  const addNote = async (noteData: Omit<NoteEntry, 'id'>) => {
    const db = await getDB();
    const id = `note-${Date.now()}`;
    const note: NoteEntry = { ...noteData, id };
    await db.put('notes', note);
    setNotes(prev => [note, ...prev]);
    return id;
  };

  const updateNote = async (note: NoteEntry) => {
    const db = await getDB();
    await db.put('notes', note);
    setNotes(prev => prev.map(n => (n.id === note.id ? note : n)));
  };

  const deleteNote = async (id: string) => {
    const db = await getDB();
    await db.delete('notes', id);
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const saveDailyReview = async (reviewData: Omit<DailyReview, 'id'>) => {
    const db = await getDB();
    const id = `review-${reviewData.date}`;
    const review: DailyReview = { ...reviewData, id };
    await db.put('dailyReviews', review);
    setDailyReviews(prev => {
      const filtered = prev.filter(r => r.date !== review.date);
      return [...filtered, review];
    });
  };

  const updateBacklogItem = async (item: BacklogItem) => {
    const db = await getDB();
    await db.put('backlog', item);
    setBacklog(prev => prev.map(b => (b.id === item.id ? item : b)));
  };

  const deleteBacklogItem = async (id: string) => {
    const db = await getDB();
    await db.delete('backlog', id);
    setBacklog(prev => prev.filter(b => b.id !== id));
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      saveStoredSettings(updated);
      return updated;
    });
  };

  const resetAllData = async () => {
    await resetDatabaseToDefault();
    setSettings(getStoredSettings());
    await loadData();
  };

  const refreshAllData = async () => {
    await loadData();
  };

  return (
    <DataContext.Provider
      value={{
        tasks,
        dsaProblems,
        aptitudeTopics,
        aptitudeTests,
        aiTopics,
        aiProjects,
        gateTopics,
        englishActivities,
        studySessions,
        notes,
        dailyReviews,
        backlog,
        settings,
        isLoading,
        currentDay,
        streak,
        stats,
        updateTask,
        addTask,
        deleteTask,
        moveTaskToBacklog,
        moveTaskToTomorrow,
        rescheduleTask,
        updateDSAProblem,
        addDSAProblem,
        deleteDSAProblem,
        updateAptitudeTopic,
        addAptitudeTest,
        deleteAptitudeTest,
        updateAITopic,
        updateAIProject,
        toggleAIProjectMilestone,
        updateGATETopic,
        updateEnglishActivity,
        addEnglishActivity,
        addStudySession,
        addNote,
        updateNote,
        deleteNote,
        saveDailyReview,
        updateBacklogItem,
        deleteBacklogItem,
        updateSettings,
        resetAllData,
        refreshAllData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
