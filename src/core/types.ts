export type BuiltinSpaceId = 'kuliah' | 'kerja' | 'belajar' | 'umum';
export type SpaceId = BuiltinSpaceId | (string & {});
export type SpaceAccent = 'indigo' | 'emerald' | 'amber' | 'slate' | 'rose' | 'cyan' | 'violet';
export type Locale = 'id' | 'en';
export type ThemePreference = 'system' | 'light' | 'dark';
export type WorkspaceMode = 'split' | 'unified';
export type LearningStatus = 'todo' | 'learning' | 'done';
export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface CustomSpace {
  id: string;
  label: string;
  description: string;
  color: SpaceAccent;
}

export interface FocusBlockerState {
  enabled: boolean;
  domains: string[];
}

export interface SpaceDefinition {
  id: SpaceId;
  labelKey: 'spaceKuliah' | 'spaceKerja' | 'spaceBelajar' | 'spaceUmum';
  descKey: 'spaceKuliahDesc' | 'spaceKerjaDesc' | 'spaceBelajarDesc' | 'spaceUmumDesc';
  shortcut: string;
}

export interface SavedTabItem {
  id: string;
  title: string;
  url: string;
  favIconUrl?: string;
  savedAt: string;
}

export interface TabSession {
  id: string;
  spaceId: SpaceId;
  title: string;
  tabs: SavedTabItem[];
  locked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailyFocusItem {
  id: SpaceId; // kuliah | kerja | belajar (1 target per primary area)
  text: string;
  done: boolean;
}

export interface DailyFocusState {
  date: string; // YYYY-MM-DD (local)
  items: DailyFocusItem[];
}

export interface PomodoroState {
  phase: PomodoroPhase;
  status: 'idle' | 'running' | 'paused';
  durationSeconds: number;
  remainingSeconds: number;
  endsAt: number | null; // epoch ms while running
  completedToday: number;
  date: string;
}

export interface LearningItem {
  id: string;
  spaceId: SpaceId;
  title: string;
  url?: string;
  status: LearningStatus;
  createdAt: string;
  completedAt?: string;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  activityDates: string[]; // unique YYYY-MM-DD list (kept rolling ~90 days)
  completedTimestamps: string[]; // ISO strings when learning items were marked done
}

export interface DeadlineItem {
  id: string;
  spaceId: SpaceId;
  title: string;
  dueDate: string; // YYYY-MM-DD
  done: boolean;
}

export interface ScheduleItem {
  id: string;
  spaceId: SpaceId;
  time: string; // HH:mm
  title: string;
  done: boolean;
  date: string; // YYYY-MM-DD
}

export interface QuickBookmark {
  id: string;
  spaceId: SpaceId;
  title: string;
  url: string;
  favIconUrl?: string;
}

export interface SettingsState {
  locale: Locale;
  theme: ThemePreference;
  workspaceMode: WorkspaceMode;
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  onboardingDismissed?: boolean;
}

export interface WeeklyStats {
  totalTabsSaved: number;
  totalPomodorosCompleted: number;
}

export interface AppState {
  version: number;
  activeSpace: SpaceId;
  customSpaces: CustomSpace[];
  focusBlocker: FocusBlockerState;
  sessions: TabSession[];
  quickBookmarks: QuickBookmark[];
  dailyFocus: DailyFocusState;
  pomodoro: PomodoroState;
  learningQueue: LearningItem[];
  notes: Record<SpaceId, string>;
  streak: StreakState;
  weeklyStats: WeeklyStats;
  deadlines: DeadlineItem[];
  schedule: ScheduleItem[];
  settings: SettingsState;
}

export interface OpenTabPreview {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
  pinned?: boolean;
  active?: boolean;
}

export interface BookmarkPreview {
  id: string;
  title: string;
  url: string;
}
