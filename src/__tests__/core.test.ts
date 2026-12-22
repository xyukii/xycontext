import { describe, expect, it } from 'vitest';
import {
  buildTabSession,
  countDuplicateTabs,
  dedupeTabItems,
  formatSessionAsMarkdown,
  isSaveableUrl,
  normalizeUrlForDedup,
} from '../core/tabs';
import {
  completePomodoroPhase,
  formatTimer,
  pausePomodoro,
  resetPomodoro,
  startPomodoro,
} from '../core/pomodoro';
import {
  getDisplayStreak,
  getWeeklyCompletedCount,
  recordLearningCompletion,
} from '../core/streak';
import { parseAndValidateBackup, serializeBackup } from '../core/backup';
import { createDefaultState, createSampleState } from '../core/defaults';
import { buildFallbackSearchUrl, runBrowserSearch } from '../core/search';
import { isUrlBlocked, normalizeBlockedDomain } from '../core/blocker';

describe('Tab Manager helpers', () => {
  it('filters out internal browser URLs', () => {
    expect(isSaveableUrl('https://github.com/example')).toBe(true);
    expect(isSaveableUrl('chrome://extensions')).toBe(false);
    expect(isSaveableUrl('chrome-extension://abc/newtab.html')).toBe(false);
    expect(isSaveableUrl('about:blank')).toBe(false);
    expect(isSaveableUrl('')).toBe(false);
  });

  it('normalizes URLs ignoring hash and tracking params', () => {
    const a = normalizeUrlForDedup('https://example.com/article?utm_source=x&id=1#top');
    const b = normalizeUrlForDedup('https://example.com/article?id=1&utm_campaign=y');
    expect(a).toBe(b);
  });

  it('detects and removes duplicate tabs cleanly', () => {
    const tabs = [
      { id: '1', title: 'A', url: 'https://example.com/doc', savedAt: '' },
      { id: '2', title: 'A dup', url: 'https://example.com/doc#section', savedAt: '' },
      { id: '3', title: 'B', url: 'https://openai.com', savedAt: '' },
    ];
    expect(countDuplicateTabs(tabs)).toBe(1);
    const { unique, removed } = dedupeTabItems(tabs);
    expect(removed).toBe(1);
    expect(unique).toHaveLength(2);
  });

  it('builds a session skipping internal pages and deduplicating', () => {
    const { session, duplicatesRemoved } = buildTabSession(
      'kuliah',
      [
        { title: 'LMS', url: 'https://lms.example.ac.id/course' },
        { title: 'LMS 2', url: 'https://lms.example.ac.id/course?utm_source=mail' },
        { title: 'Chrome', url: 'chrome://settings' },
      ],
      'Riset Skripsi',
    );
    expect(session).not.toBeNull();
    expect(session!.title).toBe('Riset Skripsi');
    expect(session!.tabs).toHaveLength(1);
    expect(duplicatesRemoved).toBe(1);
  });
  it('formats a tab session cleanly as Markdown', () => {
    const md = formatSessionAsMarkdown({
      id: 's1',
      spaceId: 'kuliah',
      title: 'Riset [Bab 2]',
      locked: false,
      createdAt: '',
      updatedAt: '',
      tabs: [
        { id: 't1', title: 'Paper [PDF]', url: 'https://example.com/a', savedAt: '' },
        { id: 't2', title: 'Docs', url: 'https://example.com/b', savedAt: '' },
      ],
    });
    expect(md).toContain('## Riset [Bab 2]');
    expect(md).toContain('- [Paper PDF](https://example.com/a)');
    expect(md).toContain('- [Docs](https://example.com/b)');
  });
});

describe('Sample onboarding state', () => {
  it('populates realistic sample data across spaces', () => {
    const sample = createSampleState('id');
    expect(sample.quickBookmarks.length).toBeGreaterThan(0);
    expect(sample.sessions.length).toBeGreaterThan(0);
    expect(sample.learningQueue.length).toBeGreaterThan(0);
    expect(sample.deadlines.length).toBeGreaterThan(0);
    expect(sample.schedule.length).toBeGreaterThan(0);
    expect(sample.settings.onboardingDismissed).toBe(true);
  });
});

describe('Pomodoro state machine', () => {
  const settings = createDefaultState().settings;

  it('formats seconds as MM:SS', () => {
    expect(formatTimer(25 * 60)).toBe('25:00');
    expect(formatTimer(65)).toBe('01:05');
    expect(formatTimer(0)).toBe('00:00');
  });

  it('starts, pauses, and resets cleanly', () => {
    const initial = resetPomodoro('focus', settings, 0);
    const started = startPomodoro(initial, 100_000);
    expect(started.status).toBe('running');
    expect(started.endsAt).toBe(100_000 + 25 * 60 * 1000);

    const paused = pausePomodoro(started, 100_000 + 60_000);
    expect(paused.status).toBe('paused');
    expect(paused.remainingSeconds).toBe(24 * 60);
  });

  it('transitions to long break on the 4th completed focus session', () => {
    const state = {
      ...resetPomodoro('focus', settings, 3),
      status: 'running' as const,
      date: '2026-12-22',
    };
    const next = completePomodoroPhase(state, settings, new Date('2026-12-22T10:00:00').getTime());
    expect(next.completedToday).toBe(4);
    expect(next.phase).toBe('longBreak');
  });
});

describe('Learning streak & weekly progress', () => {
  it('increments consecutive day streaks and resets after a gap', () => {
    const day1 = new Date('2026-12-20T09:00:00');
    const day2 = new Date('2026-12-21T09:00:00');
    const day4 = new Date('2026-12-23T09:00:00');

    let streak = createDefaultState().streak;
    streak = recordLearningCompletion(streak, day1);
    expect(getDisplayStreak(streak, day1)).toBe(1);

    streak = recordLearningCompletion(streak, day2);
    expect(getDisplayStreak(streak, day2)).toBe(2);
    expect(getWeeklyCompletedCount(streak, day2)).toBe(2);

    // Same day doesn't double-increment streak
    streak = recordLearningCompletion(streak, day2);
    expect(getDisplayStreak(streak, day2)).toBe(2);
    expect(getWeeklyCompletedCount(streak, day2)).toBe(3);

    // Gap of 2 days breaks display streak
    expect(getDisplayStreak(streak, day4)).toBe(0);
    streak = recordLearningCompletion(streak, day4);
    expect(streak.currentStreak).toBe(1);
    expect(streak.longestStreak).toBe(2);
  });
});

describe('Backup serialization & validation', () => {
  it('round-trips a valid state backup and rejects malformed JSON', () => {
    const state = createDefaultState();
    state.notes.kuliah = 'Catatan UTS';
    const raw = serializeBackup(state);
    const restored = parseAndValidateBackup(raw);
    expect(restored).not.toBeNull();
    expect(restored!.notes.kuliah).toBe('Catatan UTS');

    expect(parseAndValidateBackup('not-json')).toBeNull();
    expect(parseAndValidateBackup('{}')).toBeNull();
  });
});

describe('Browser default search engine helper', () => {
  it('builds a properly encoded fallback search URL', () => {
    expect(buildFallbackSearchUrl('react 19 hooks')).toBe(
      'https://www.google.com/search?q=react%2019%20hooks',
    );
  });

  it('ignores empty queries and delegates to chrome.search.query when available', async () => {
    const calls: Array<{ text: string; disposition?: string }> = [];
    const origChrome = (globalThis as { chrome?: unknown }).chrome;
    (globalThis as { chrome?: unknown }).chrome = {
      search: {
        query: async (info: { text: string; disposition?: string }) => {
          calls.push(info);
        },
      },
    };

    try {
      expect(await runBrowserSearch('   ')).toBe(false);
      expect(await runBrowserSearch('chrome extensions mv3', false)).toBe(true);
      expect(await runBrowserSearch('typescript generics', true)).toBe(true);
      expect(calls).toEqual([
        { text: 'chrome extensions mv3', disposition: 'CURRENT_TAB' },
        { text: 'typescript generics', disposition: 'NEW_TAB' },
      ]);
    } finally {
      (globalThis as { chrome?: unknown }).chrome = origChrome;
    }
  });
});

describe('Focus Site Blocker helper', () => {
  it('normalizes blocked domain inputs cleanly', () => {
    expect(normalizeBlockedDomain('https://www.Instagram.com/reels/')).toBe('instagram.com');
    expect(normalizeBlockedDomain('www.tiktok.com')).toBe('tiktok.com');
    expect(normalizeBlockedDomain('  x.com  ')).toBe('x.com');
  });

  it('matches exact and subdomain URLs while ignoring unrelated domains and chrome URLs', () => {
    const blocked = ['instagram.com', 'tiktok.com'];
    expect(isUrlBlocked('https://instagram.com/explore', blocked)).toBe('instagram.com');
    expect(isUrlBlocked('https://www.instagram.com/', blocked)).toBe('instagram.com');
    expect(isUrlBlocked('https://m.tiktok.com/v/123', blocked)).toBe('tiktok.com');
    expect(isUrlBlocked('https://notinstagram.com/', blocked)).toBeNull();
    expect(isUrlBlocked('https://github.com/', blocked)).toBeNull();
    expect(isUrlBlocked('chrome://extensions', blocked)).toBeNull();
  });
});
