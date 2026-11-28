export type TrackType = 'dsa' | 'aptitude' | 'ai' | 'gate' | 'english' | 'projects';

export type TaskStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped' | 'needs_revision';
export type PriorityLevel = 'high' | 'medium' | 'low';

export interface CurriculumTask {
  id: string;
  dayNumber: number; // 1 to 30
  track: TrackType;
  title: string;
  topic: string;
  subtopics: string[];
  description: string;
  learningObjectives: string[];
  estimatedMinutes: number;
  actualMinutes: number;
  priority: PriorityLevel;
  status: TaskStatus;
  notes: string;
  resourceLinks: string[];
  completedAt?: string | null;
  problemIds?: string[];
  practiceCount?: number;
}

export type DSADifficulty = 'Easy' | 'Medium' | 'Hard';
export type DSAStatus = 'Not Started' | 'Attempted' | 'Solved' | 'Solved Independently' | 'Needs Revision' | 'Mastered';

export interface DSAProblem {
  id: string;
  name: string;
  topic: string;
  difficulty: DSADifficulty;
  platform: 'LeetCode' | 'GFG' | 'HackerRank' | 'CodeChef' | 'Other';
  url: string;
  status: DSAStatus;
  solvedIndependently: boolean;
  usedHints: boolean;
  viewedSolution: boolean;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  mistakes: string;
  notes: string;
  attemptedDate: string | null;
  solvedDate: string | null;
  timeSpentMinutes: number;
  nextRevisionDate: string | null;
  revisionInterval: number; // 1, 3, 7, 14
  revisionHistory?: { date: string; confidence: number; note: string }[];
}

export interface AptitudeTopic {
  id: string;
  category: 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability';
  name: string;
  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracy: number;
  averageTimeSeconds: number;
  bestScore: number;
  weaknesses: string;
  notes: string;
  lastPracticedDate: string | null;
}

export interface AptitudeTest {
  id: string;
  name: string;
  date: string;
  category: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  timeSpentMinutes: number;
  score: number;
  accuracy: number;
  notes: string;
}

export interface AITopic {
  id: string;
  sectionNumber: number;
  sectionTitle: string;
  title: string;
  subtopics: string[];
  status: 'not_started' | 'in_progress' | 'completed' | 'needs_revision';
  confidence: number; // 1 to 5
  notes: string;
  resourceUrl: string;
  practicalExercise: string;
  interviewQuestions: string[];
  completedDate: string | null;
  revisionDate: string | null;
}

export interface AIProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
  notes: string;
  completedDate?: string | null;
}

export interface AIProject {
  id: string;
  title: string;
  tagline: string;
  description: string;
  architectureOverview: string;
  techStack: string[];
  milestones: AIProjectMilestone[];
  status: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  githubUrl: string;
  demoUrl: string;
  notes: string;
}

export interface GATETopic {
  id: string;
  subject: 'Operating System' | 'Computer Networks' | 'DBMS';
  topicName: string;
  subtopics: string[];
  status: 'not_started' | 'in_progress' | 'completed' | 'needs_revision';
  confidence: number; // 1 to 5
  studyNotes: string;
  pyqsAttempted: number;
  pyqsCorrect: number;
  pyqsIncorrect: number;
  accuracy: number;
  revisionDate: string | null;
  timeStudiedMinutes: number;
}

export interface EnglishActivity {
  id: string;
  date: string;
  type: string;
  title: string;
  prompt: string;
  durationMinutes: number;
  recordingLink?: string;
  feedback: string;
  mistakes: string;
  improvementNotes: string;
  completed: boolean;
}

export interface StudySession {
  id: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  track: TrackType;
  taskTitle?: string;
  notes?: string;
  completed: boolean;
}

export interface NoteEntry {
  id: string;
  title: string;
  category: 'DSA Mistakes' | 'Aptitude Mistakes' | 'AI Learning Notes' | 'GATE Notes' | 'English Mistakes' | 'Interview Feedback' | 'Daily Reflection';
  date: string;
  content: string;
  tags: string[];
  relatedTopic?: string;
  relatedProblem?: string;
}

export interface DailyReview {
  id: string;
  date: string; // YYYY-MM-DD
  dayNumber: number;
  whatILearned: string;
  whatICompleted: string;
  whatIStruggledWith: string;
  topicsNeedingRevision: string;
  problemsSolvedCount: number;
  questionsPracticedCount: number;
  studyHours: number;
  improvementTomorrow: string;
  rating: number; // 1 to 5
}

export interface BacklogItem {
  id: string;
  taskId?: string;
  topic: string;
  track: TrackType;
  originalPlannedDate: string;
  newPlannedDate: string | null;
  priority: PriorityLevel;
  estimatedDurationMinutes: number;
  reason: string;
  status: 'pending' | 'rescheduled' | 'completed' | 'dropped';
}

export interface UserSettings {
  startDate: string; // YYYY-MM-DD
  targetDays: number;
  dailyHours: {
    dsa: number;
    aptitude: number;
    ai: number;
    gate: number;
    english: number;
  };
  minEffortHours: {
    dsa: number;
    aptitude: number;
    ai: number;
    gate: number;
    english: number;
  };
  isMinEffortMode: boolean;
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  primaryLanguage: string;
  soundEnabled: boolean;
}
