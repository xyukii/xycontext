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
export const DEFAULT_SPACE_ACCENTS: Record<string, 'indigo' | 'emerald' | 'amber' | 'slate'> = {
  kuliah: 'indigo',
  kerja: 'emerald',
  belajar: 'amber',
  umum: 'slate',
};
export const SPACE_ACCENT_OPTIONS = ['indigo', 'emerald', 'amber', 'rose', 'cyan', 'violet', 'slate'] as const;

export function getSpaceAccent(
  spaceId: SpaceId,
  customSpaces: Array<{ id: string; color: string }> = [],
): string {
  const custom = customSpaces.find((s) => s.id === spaceId);
  if (custom) return custom.color;
  return DEFAULT_SPACE_ACCENTS[spaceId] ?? 'slate';
}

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
    customSpaces: [],
    focusBlocker: {
      enabled: true,
      domains: [],
    },
    sessions: [],
    quickBookmarks: [],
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
    weeklyStats: {
      totalTabsSaved: 0,
      totalPomodorosCompleted: 0,
    },
    deadlines: [],
    schedule: [],
    settings: {
      locale: 'id',
      theme: 'system',
      workspaceMode: 'split',
      pomodoroFocusMinutes: 25,
      pomodoroShortBreakMinutes: 5,
      pomodoroLongBreakMinutes: 15,
      onboardingDismissed: false,
    },
  };
}

export function createSampleState(locale: 'id' | 'en' = 'id'): AppState {
  const now = new Date();
  const today = getLocalDateString(now);
  const addDays = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return getLocalDateString(d);
  };
  const isoNow = now.toISOString();
  const isId = locale === 'id';

  return {
    version: SCHEMA_VERSION,
    activeSpace: 'kuliah',
    customSpaces: [],
    focusBlocker: {
      enabled: true,
      domains: ['instagram.com', 'tiktok.com', 'x.com'],
    },
    quickBookmarks: [
      { id: 'qb_1', spaceId: 'kuliah', title: 'Google Scholar', url: 'https://scholar.google.com' },
      { id: 'qb_2', spaceId: 'kuliah', title: 'Overleaf', url: 'https://www.overleaf.com' },
      { id: 'qb_3', spaceId: 'kuliah', title: 'Zotero Web', url: 'https://www.zotero.org' },
      { id: 'qb_4', spaceId: 'kuliah', title: 'Google Docs', url: 'https://docs.google.com' },
      { id: 'qb_5', spaceId: 'kerja', title: 'GitHub', url: 'https://github.com' },
      { id: 'qb_6', spaceId: 'kerja', title: 'Linear', url: 'https://linear.app' },
      { id: 'qb_7', spaceId: 'kerja', title: 'Gmail', url: 'https://mail.google.com' },
      { id: 'qb_8', spaceId: 'kerja', title: 'Figma', url: 'https://www.figma.com' },
      { id: 'qb_9', spaceId: 'belajar', title: 'roadmap.sh', url: 'https://roadmap.sh' },
      { id: 'qb_10', spaceId: 'belajar', title: 'MDN Docs', url: 'https://developer.mozilla.org' },
      { id: 'qb_11', spaceId: 'belajar', title: 'TypeScript', url: 'https://www.typescriptlang.org/docs/' },
      { id: 'qb_12', spaceId: 'umum', title: 'YouTube', url: 'https://www.youtube.com' },
    ],
    sessions: [
      {
        id: 'sess_sample_1',
        spaceId: 'kuliah',
        title: isId ? 'Riset Skripsi — Bab 2' : 'Thesis Research — Chapter 2',
        locked: true,
        createdAt: isoNow,
        updatedAt: isoNow,
        tabs: [
          {
            id: 'tab_s1',
            title: 'Attention Is All You Need — arXiv',
            url: 'https://arxiv.org/abs/1706.03762',
            savedAt: isoNow,
          },
          {
            id: 'tab_s2',
            title: 'IEEE Xplore Digital Library',
            url: 'https://ieeexplore.ieee.org',
            savedAt: isoNow,
          },
          {
            id: 'tab_s3',
            title: 'Overleaf — Template Laporan',
            url: 'https://www.overleaf.com/gallery',
            savedAt: isoNow,
          },
        ],
      },
      {
        id: 'sess_sample_2',
        spaceId: 'kerja',
        title: isId ? 'Sprint Planning & Repo' : 'Sprint Planning & Repo',
        locked: false,
        createdAt: isoNow,
        updatedAt: isoNow,
        tabs: [
          {
            id: 'tab_s4',
            title: 'GitHub Pull Requests',
            url: 'https://github.com/pulls',
            savedAt: isoNow,
          },
          {
            id: 'tab_s5',
            title: 'Tailwind CSS Documentation',
            url: 'https://tailwindcss.com/docs',
            savedAt: isoNow,
          },
        ],
      },
      {
        id: 'sess_sample_3',
        spaceId: 'belajar',
        title: isId ? 'Referensi Chrome Extension MV3' : 'Chrome Extension MV3 Reference',
        locked: false,
        createdAt: isoNow,
        updatedAt: isoNow,
        tabs: [
          {
            id: 'tab_s6',
            title: 'Chrome Extensions Documentation',
            url: 'https://developer.chrome.com/docs/extensions',
            savedAt: isoNow,
          },
          {
            id: 'tab_s7',
            title: 'Vite Guide',
            url: 'https://vite.dev/guide/',
            savedAt: isoNow,
          },
        ],
      },
    ],
    dailyFocus: {
      date: today,
      items: [
        {
          id: 'kuliah',
          text: isId ? 'Selesaikan revisi Bab 2 tinjauan pustaka' : 'Finish Chapter 2 literature review edits',
          done: false,
        },
        {
          id: 'kerja',
          text: isId ? 'Review 2 pull request dan update tiket sprint' : 'Review 2 PRs and update sprint board',
          done: true,
        },
        {
          id: 'belajar',
          text: isId ? 'Latihan TypeScript generics 30 menit' : 'Practice TypeScript generics for 30 mins',
          done: false,
        },
      ],
    },
    pomodoro: {
      phase: 'focus',
      status: 'idle',
      durationSeconds: 25 * 60,
      remainingSeconds: 25 * 60,
      endsAt: null,
      completedToday: 2,
      date: today,
    },
    learningQueue: [
      {
        id: 'lq_1',
        spaceId: 'kuliah',
        title: isId ? 'Cara Menulis Sitasi IEEE yang Rapi' : 'Clean IEEE Citation Guide',
        url: 'https://journals.ieeeauthorcenter.ieee.org',
        status: 'learning',
        createdAt: isoNow,
      },
      {
        id: 'lq_2',
        spaceId: 'kuliah',
        title: isId ? 'Metodologi Penelitian Kuantitatif' : 'Quantitative Research Methodology',
        status: 'done',
        createdAt: isoNow,
        completedAt: isoNow,
      },
      {
        id: 'lq_3',
        spaceId: 'belajar',
        title: 'React 19 New Hooks Overview',
        url: 'https://react.dev/reference/react',
        status: 'todo',
        createdAt: isoNow,
      },
      {
        id: 'lq_4',
        spaceId: 'kerja',
        title: 'Playwright Best Practices',
        url: 'https://playwright.dev/docs/best-practices',
        status: 'learning',
        createdAt: isoNow,
      },
    ],
    notes: {
      kuliah: isId
        ? 'Jadwal bimbingan berikutnya: bawa draft Bab 2 + ringkasan 5 jurnal utama.\nFormat margin laporan: 4-3-3-3 cm.'
        : 'Next advisor sync: bring Chapter 2 draft + 5 key paper summaries.',
      kerja: isId
        ? 'npm run build && npm run verify\nFokus minggu ini: stabilkan release v1.1 dan cek feedback user.'
        : 'npm run build && npm run verify\nThis week: stabilize v1.1 release.',
      belajar: isId
        ? 'Target bulan ini: kuasai Chrome Extension MV3 & Playwright E2E testing.'
        : 'Goal this month: master Chrome Extension MV3 & Playwright E2E testing.',
      umum: '',
    },
    streak: {
      currentStreak: 4,
      longestStreak: 7,
      lastActiveDate: today,
      activityDates: [addDays(-3), addDays(-2), addDays(-1), today],
      completedTimestamps: [isoNow, isoNow, isoNow],
    },
    weeklyStats: {
      totalTabsSaved: 24,
      totalPomodorosCompleted: 9,
    },
    deadlines: [
      {
        id: 'dl_1',
        spaceId: 'kuliah',
        title: isId ? 'Submit Draft Bab 2 Skripsi' : 'Submit Thesis Chapter 2 Draft',
        dueDate: addDays(2),
        done: false,
      },
      {
        id: 'dl_2',
        spaceId: 'kerja',
        title: isId ? 'Demo Sprint v1.1' : 'Sprint v1.1 Demo',
        dueDate: addDays(5),
        done: false,
      },
      {
        id: 'dl_3',
        spaceId: 'belajar',
        title: isId ? 'Selesaikan Modul TypeScript' : 'Complete TypeScript Module',
        dueDate: addDays(9),
        done: false,
      },
    ],
    schedule: [
      {
        id: 'sch_1',
        spaceId: 'kuliah',
        time: '09:00',
        title: isId ? 'Kelas Metodologi Penelitian' : 'Research Methodology Class',
        done: true,
        date: today,
      },
      {
        id: 'sch_2',
        spaceId: 'kerja',
        time: '13:30',
        title: isId ? 'Daily Standup Tim' : 'Team Daily Standup',
        done: false,
        date: today,
      },
      {
        id: 'sch_3',
        spaceId: 'belajar',
        time: '19:30',
        title: isId ? 'Sesi Belajar Skill Mandiri' : 'Self-learning Session',
        done: false,
        date: today,
      },
    ],
    settings: {
      locale,
      theme: 'system',
      workspaceMode: 'split',
      pomodoroFocusMinutes: 25,
      pomodoroShortBreakMinutes: 5,
      pomodoroLongBreakMinutes: 15,
      onboardingDismissed: true,
    },
  };
}
