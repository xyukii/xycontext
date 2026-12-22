import {
  APP_STATE_KEY,
  COLOR_SCHEME_STORAGE_KEY,
  createDefaultState,
  createEmptyDailyFocus,
  getLocalDateString,
} from './defaults';
import type { AppState, ThemePreference } from './types';

export function hasChromeStorage(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.storage !== 'undefined' &&
    typeof chrome.storage.local !== 'undefined'
  );
}

export function applyThemePreference(theme: ThemePreference): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = theme === 'light' || theme === 'dark' ? theme : 'light dark';
  if (meta) {
    meta.setAttribute('content', content);
  }
  try {
    if (theme === 'system') {
      localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    } else {
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore storage errors
  }
}

export function normalizeLoadedState(raw: unknown): AppState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;

  const obj = raw as Partial<AppState>;
  const today = getLocalDateString();

  const dailyFocus =
    obj.dailyFocus && obj.dailyFocus.date === today && Array.isArray(obj.dailyFocus.items)
      ? obj.dailyFocus
      : createEmptyDailyFocus(today);

  const pomodoro = obj.pomodoro
    ? {
        ...fallback.pomodoro,
        ...obj.pomodoro,
        completedToday: obj.pomodoro.date === today ? obj.pomodoro.completedToday : 0,
        date: today,
      }
    : fallback.pomodoro;

  const customSpaces = Array.isArray(obj.customSpaces) ? obj.customSpaces : fallback.customSpaces;
  const validSpaceIds = new Set(['kuliah', 'kerja', 'belajar', 'umum', ...customSpaces.map((s) => s.id)]);
  const notes: Record<string, string> = {
    kuliah: obj.notes?.kuliah ?? '',
    kerja: obj.notes?.kerja ?? '',
    belajar: obj.notes?.belajar ?? '',
    umum: obj.notes?.umum ?? '',
  };
  for (const cs of customSpaces) {
    notes[cs.id] = obj.notes?.[cs.id] ?? '';
  }

  return {
    version: fallback.version,
    activeSpace: obj.activeSpace && validSpaceIds.has(obj.activeSpace)
      ? obj.activeSpace
      : fallback.activeSpace,
    customSpaces,
    focusBlocker: obj.focusBlocker
      ? {
          enabled: typeof obj.focusBlocker.enabled === 'boolean' ? obj.focusBlocker.enabled : true,
          domains: Array.isArray(obj.focusBlocker.domains) ? obj.focusBlocker.domains : [],
        }
      : fallback.focusBlocker,
    sessions: Array.isArray(obj.sessions) ? obj.sessions : fallback.sessions,
    quickBookmarks: Array.isArray(obj.quickBookmarks) ? obj.quickBookmarks : fallback.quickBookmarks,
    dailyFocus,
    pomodoro,
    learningQueue: Array.isArray(obj.learningQueue) ? obj.learningQueue : fallback.learningQueue,
    notes,
    streak: obj.streak
      ? {
          currentStreak: Number(obj.streak.currentStreak) || 0,
          longestStreak: Number(obj.streak.longestStreak) || 0,
          lastActiveDate: obj.streak.lastActiveDate ?? null,
          activityDates: Array.isArray(obj.streak.activityDates) ? obj.streak.activityDates : [],
          completedTimestamps: Array.isArray(obj.streak.completedTimestamps)
            ? obj.streak.completedTimestamps
            : [],
        }
      : fallback.streak,
    weeklyStats: obj.weeklyStats
      ? {
          totalTabsSaved: Number(obj.weeklyStats.totalTabsSaved) || 0,
          totalPomodorosCompleted: Number(obj.weeklyStats.totalPomodorosCompleted) || 0,
        }
      : fallback.weeklyStats,
    deadlines: Array.isArray(obj.deadlines) ? obj.deadlines : fallback.deadlines,
    schedule: Array.isArray(obj.schedule) ? obj.schedule : fallback.schedule,
    settings: {
      ...fallback.settings,
      ...(obj.settings ?? {}),
      workspaceMode: obj.settings?.workspaceMode === 'unified' ? 'unified' : 'split',
    },
  };
}

export async function loadAppState(): Promise<AppState> {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get(APP_STATE_KEY);
    return normalizeLoadedState(result[APP_STATE_KEY]);
  }
  try {
    const raw = localStorage.getItem(APP_STATE_KEY);
    if (!raw) return createDefaultState();
    return normalizeLoadedState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export async function saveAppState(state: AppState): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [APP_STATE_KEY]: state });
    return;
  }
  try {
    localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in fallback mode
  }
}

export function subscribeAppState(onChange: (next: AppState) => void): () => void {
  if (hasChromeStorage() && chrome.storage.onChanged) {
    const listener = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName === 'local' && changes[APP_STATE_KEY]?.newValue) {
        onChange(normalizeLoadedState(changes[APP_STATE_KEY].newValue));
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
  if (typeof window !== 'undefined') {
    const listener = (event: StorageEvent) => {
      if (event.key === APP_STATE_KEY && event.newValue) {
        try {
          onChange(normalizeLoadedState(JSON.parse(event.newValue)));
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }
  return () => {};
}
