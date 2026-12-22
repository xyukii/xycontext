import type { AppState, DailyFocusState, SpaceDefinition, SpaceId } from './types';

export const APP_STATE_KEY = 'xycontext_state';
export const SCHEMA_VERSION = 1;
export const COLOR_SCHEME_STORAGE_KEY = 'xycontext-color-scheme';

export const SPACES: SpaceDefinition[] = [
  { id: 'kuliah', labelKey: 'spaceKuliah', descKey: 'spaceKuliahDesc', shortcut: '1' },
  { id: 'kerja', labelKey: 'spaceKerja', descKey: 'spaceKerjaDesc', shortcut: '2' },
  { id: 'belajar', labelKey: 'spaceBelajar', descKey: 'spaceBelajarDesc', shortcut: '3' },
  { id: 'umum', labelKey: 'spaceUmum', descKey: 'spaceUmumDesc', shortcut: '4' },
];

export const PRIMARY_FOCUS_SPACES: SpaceId[] = ['kuliah', 'kerja', 'belajar'];

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyDailyFocus(date = getLocalDateString()): DailyFocusState {
  return {
    date,
    items: [
      { id: 'kuliah', text: '', done: false },
      { id: 'kerja', text: '', done: false },
      { id: 'belajar', text: '', done: false },
    ],
  };
}

export function createDefaultState(): AppState {
  const today = getLocalDateString();
  return {
    version: SCHEMA_VERSION,
    activeSpace: 'kuliah',
    sessions: [],
    dailyFocus: createEmptyDailyFocus(today),
    pomodoro: {
      phase: 'focus',
      status: 'idle',
      durationSeconds: 25 * 60,
      remainingSeconds: 25 * 60,
      endsAt: null,
      completedToday: 0,
      date: today,
    },
    learningQueue: [],
    notes: {
      kuliah: '',
      kerja: '',
      belajar: '',
      umum: '',
    },
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      activityDates: [],
      completedTimestamps: [],
    },
    deadlines: [],
    schedule: [],
    settings: {
      locale: 'id',
      theme: 'system',
      pomodoroFocusMinutes: 25,
      pomodoroShortBreakMinutes: 5,
      pomodoroLongBreakMinutes: 15,
    },
  };
}
