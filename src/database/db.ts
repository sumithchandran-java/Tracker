import type {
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
} from '../types/index.ts';
import type { DBSchema, IDBPDatabase } from 'idb';
import { openDB } from 'idb';
import {
  initialUserSettings,
  initialCurriculumTasks,
  initialDSAProblems,
  initialAptitudeTopics,
  initialAITopics,
  initialAIProjects,
  initialGATETopics,
  initialEnglishActivities
} from './seedData.ts';

const DB_NAME = 'preppilot-db';
const DB_VERSION = 1;

export interface PrepPilotDB extends DBSchema {
  tasks: {
    key: string;
    value: CurriculumTask;
    indexes: { 'by-day': number; 'by-track': string; 'by-status': string };
  };
  dsaProblems: {
    key: string;
    value: DSAProblem;
    indexes: { 'by-topic': string; 'by-status': string; 'by-difficulty': string };
  };
  aptitudeTopics: {
    key: string;
    value: AptitudeTopic;
    indexes: { 'by-category': string };
  };
  aptitudeTests: {
    key: string;
    value: AptitudeTest;
    indexes: { 'by-date': string };
  };
  aiTopics: {
    key: string;
    value: AITopic;
    indexes: { 'by-section': number; 'by-status': string };
  };
  aiProjects: {
    key: string;
    value: AIProject;
  };
  gateTopics: {
    key: string;
    value: GATETopic;
    indexes: { 'by-subject': string; 'by-status': string };
  };
  englishActivities: {
    key: string;
    value: EnglishActivity;
    indexes: { 'by-date': string };
  };
  studySessions: {
    key: string;
    value: StudySession;
    indexes: { 'by-track': string };
  };
  notes: {
    key: string;
    value: NoteEntry;
    indexes: { 'by-category': string; 'by-date': string };
  };
  dailyReviews: {
    key: string;
    value: DailyReview;
    indexes: { 'by-date': string; 'by-day': number };
  };
  backlog: {
    key: string;
    value: BacklogItem;
    indexes: { 'by-track': string; 'by-status': string };
  };
}

let dbPromise: Promise<IDBPDatabase<PrepPilotDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<PrepPilotDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PrepPilotDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Tasks store
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-day', 'dayNumber');
          taskStore.createIndex('by-track', 'track');
          taskStore.createIndex('by-status', 'status');
        }

        // DSA Problems
        if (!db.objectStoreNames.contains('dsaProblems')) {
          const dsaStore = db.createObjectStore('dsaProblems', { keyPath: 'id' });
          dsaStore.createIndex('by-topic', 'topic');
          dsaStore.createIndex('by-status', 'status');
          dsaStore.createIndex('by-difficulty', 'difficulty');
        }

        // Aptitude
        if (!db.objectStoreNames.contains('aptitudeTopics')) {
          const aptStore = db.createObjectStore('aptitudeTopics', { keyPath: 'id' });
          aptStore.createIndex('by-category', 'category');
        }
        if (!db.objectStoreNames.contains('aptitudeTests')) {
          const testStore = db.createObjectStore('aptitudeTests', { keyPath: 'id' });
          testStore.createIndex('by-date', 'date');
        }

        // AI Topics & Projects
        if (!db.objectStoreNames.contains('aiTopics')) {
          const aiStore = db.createObjectStore('aiTopics', { keyPath: 'id' });
          aiStore.createIndex('by-section', 'sectionNumber');
          aiStore.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('aiProjects')) {
          db.createObjectStore('aiProjects', { keyPath: 'id' });
        }

        // GATE Topics
        if (!db.objectStoreNames.contains('gateTopics')) {
          const gateStore = db.createObjectStore('gateTopics', { keyPath: 'id' });
          gateStore.createIndex('by-subject', 'subject');
          gateStore.createIndex('by-status', 'status');
        }

        // English Activities
        if (!db.objectStoreNames.contains('englishActivities')) {
          const engStore = db.createObjectStore('englishActivities', { keyPath: 'id' });
          engStore.createIndex('by-date', 'date');
        }

        // Study Sessions
        if (!db.objectStoreNames.contains('studySessions')) {
          const sessionStore = db.createObjectStore('studySessions', { keyPath: 'id' });
          sessionStore.createIndex('by-track', 'track');
        }

        // Notes
        if (!db.objectStoreNames.contains('notes')) {
          const noteStore = db.createObjectStore('notes', { keyPath: 'id' });
          noteStore.createIndex('by-category', 'category');
          noteStore.createIndex('by-date', 'date');
        }

        // Daily Reviews
        if (!db.objectStoreNames.contains('dailyReviews')) {
          const revStore = db.createObjectStore('dailyReviews', { keyPath: 'id' });
          revStore.createIndex('by-date', 'date');
          revStore.createIndex('by-day', 'dayNumber');
        }

        // Backlog
        if (!db.objectStoreNames.contains('backlog')) {
          const backStore = db.createObjectStore('backlog', { keyPath: 'id' });
          backStore.createIndex('by-track', 'track');
          backStore.createIndex('by-status', 'status');
        }
      }
    });
  }
  return dbPromise;
}

// LocalStorage helpers for Settings
const SETTINGS_KEY = 'preppilot_settings';

export function getStoredSettings(): UserSettings {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        return { ...initialUserSettings, ...JSON.parse(raw) };
      }
    }
  } catch (e) {
    console.error('Failed to parse settings from localStorage', e);
  }
  return initialUserSettings;
}

export function saveStoredSettings(settings: UserSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      if (typeof document !== 'undefined') {
        if (settings.theme === 'dark') {
          document.documentElement.classList.add('dark');
          document.documentElement.classList.remove('light');
        } else {
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        }
      }
    }
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

// Initialize seed data if database is fresh
export async function initializeDatabase(): Promise<void> {
  const db = await getDB();
  const taskCount = await db.count('tasks');
  
  if (taskCount === 0) {
    console.log('Seeding PrepPilot database with initial curriculum...');
    const tx = db.transaction(
      ['tasks', 'dsaProblems', 'aptitudeTopics', 'aiTopics', 'aiProjects', 'gateTopics', 'englishActivities'],
      'readwrite'
    );

    for (const task of initialCurriculumTasks) {
      await tx.objectStore('tasks').put(task);
    }
    for (const prob of initialDSAProblems) {
      await tx.objectStore('dsaProblems').put(prob);
    }
    for (const apt of initialAptitudeTopics) {
      await tx.objectStore('aptitudeTopics').put(apt);
    }
    for (const ai of initialAITopics) {
      await tx.objectStore('aiTopics').put(ai);
    }
    for (const proj of initialAIProjects) {
      await tx.objectStore('aiProjects').put(proj);
    }
    for (const gate of initialGATETopics) {
      await tx.objectStore('gateTopics').put(gate);
    }
    for (const eng of initialEnglishActivities) {
      await tx.objectStore('englishActivities').put(eng);
    }

    await tx.done;
    console.log('PrepPilot database initialized successfully.');
  }
}

// Backup & Export / Import
export interface FullDatabaseBackup {
  version: number;
  exportDate: string;
  settings: UserSettings;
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
}

export async function exportDatabaseToJSON(): Promise<string> {
  const db = await getDB();
  const backup: FullDatabaseBackup = {
    version: DB_VERSION,
    exportDate: new Date().toISOString(),
    settings: getStoredSettings(),
    tasks: await db.getAll('tasks'),
    dsaProblems: await db.getAll('dsaProblems'),
    aptitudeTopics: await db.getAll('aptitudeTopics'),
    aptitudeTests: await db.getAll('aptitudeTests'),
    aiTopics: await db.getAll('aiTopics'),
    aiProjects: await db.getAll('aiProjects'),
    gateTopics: await db.getAll('gateTopics'),
    englishActivities: await db.getAll('englishActivities'),
    studySessions: await db.getAll('studySessions'),
    notes: await db.getAll('notes'),
    dailyReviews: await db.getAll('dailyReviews'),
    backlog: await db.getAll('backlog')
  };

  return JSON.stringify(backup, null, 2);
}

export async function importDatabaseFromJSON(jsonString: string): Promise<boolean> {
  try {
    const backup: FullDatabaseBackup = JSON.parse(jsonString);
    if (!backup.tasks || !backup.dsaProblems) {
      throw new Error('Invalid backup schema');
    }

    const db = await getDB();
    const storeNames = [
      'tasks', 'dsaProblems', 'aptitudeTopics', 'aptitudeTests',
      'aiTopics', 'aiProjects', 'gateTopics', 'englishActivities',
      'studySessions', 'notes', 'dailyReviews', 'backlog'
    ] as const;

    const tx = db.transaction(storeNames as any, 'readwrite');
    for (const name of storeNames) {
      await (tx.objectStore as any)(name).clear();
    }

    for (const t of backup.tasks || []) await tx.objectStore('tasks').put(t);
    for (const p of backup.dsaProblems || []) await tx.objectStore('dsaProblems').put(p);
    for (const a of backup.aptitudeTopics || []) await tx.objectStore('aptitudeTopics').put(a);
    for (const at of backup.aptitudeTests || []) await tx.objectStore('aptitudeTests').put(at);
    for (const ai of backup.aiTopics || []) await tx.objectStore('aiTopics').put(ai);
    for (const ap of backup.aiProjects || []) await tx.objectStore('aiProjects').put(ap);
    for (const g of backup.gateTopics || []) await tx.objectStore('gateTopics').put(g);
    for (const e of backup.englishActivities || []) await tx.objectStore('englishActivities').put(e);
    for (const s of backup.studySessions || []) await tx.objectStore('studySessions').put(s);
    for (const n of backup.notes || []) await tx.objectStore('notes').put(n);
    for (const dr of backup.dailyReviews || []) await tx.objectStore('dailyReviews').put(dr);
    for (const b of backup.backlog || []) await tx.objectStore('backlog').put(b);

    await tx.done;

    if (backup.settings) {
      saveStoredSettings(backup.settings);
    }

    return true;
  } catch (err) {
    console.error('Failed to import backup', err);
    return false;
  }
}

export async function resetDatabaseToDefault(): Promise<void> {
  const db = await getDB();
  const storeNames = [
    'tasks', 'dsaProblems', 'aptitudeTopics', 'aptitudeTests',
    'aiTopics', 'aiProjects', 'gateTopics', 'englishActivities',
    'studySessions', 'notes', 'dailyReviews', 'backlog'
  ] as const;

  const tx = db.transaction(storeNames as any, 'readwrite');
  for (const name of storeNames) {
    await (tx.objectStore as any)(name).clear();
  }

  for (const task of initialCurriculumTasks) await tx.objectStore('tasks').put(task);
  for (const prob of initialDSAProblems) await tx.objectStore('dsaProblems').put(prob);
  for (const apt of initialAptitudeTopics) await tx.objectStore('aptitudeTopics').put(apt);
  for (const ai of initialAITopics) await tx.objectStore('aiTopics').put(ai);
  for (const proj of initialAIProjects) await tx.objectStore('aiProjects').put(proj);
  for (const gate of initialGATETopics) await tx.objectStore('gateTopics').put(gate);
  for (const eng of initialEnglishActivities) await tx.objectStore('englishActivities').put(eng);

  await tx.done;
  saveStoredSettings(initialUserSettings);
}
