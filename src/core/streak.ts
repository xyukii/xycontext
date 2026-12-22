import { getLocalDateString } from './defaults';
import type { StreakState } from './types';

function diffDays(dateA: string, dateB: string): number {
  const [yA, mA, dA] = dateA.split('-').map(Number);
  const [yB, mB, dB] = dateB.split('-').map(Number);
  const utcA = Date.UTC(yA, mA - 1, dA);
  const utcB = Date.UTC(yB, mB - 1, dB);
  return Math.round((utcB - utcA) / (24 * 60 * 60 * 1000));
}

export function recordLearningCompletion(
  streak: StreakState,
  now = new Date(),
): StreakState {
  const today = getLocalDateString(now);
  const timestamp = now.toISOString();

  const activityDates = streak.activityDates.includes(today)
    ? streak.activityDates
    : [...streak.activityDates, today].slice(-90);

  let currentStreak = streak.currentStreak;
  if (streak.lastActiveDate === today) {
    currentStreak = Math.max(1, currentStreak);
  } else if (streak.lastActiveDate && diffDays(streak.lastActiveDate, today) === 1) {
    currentStreak = currentStreak + 1;
  } else {
    currentStreak = 1;
  }

  const longestStreak = Math.max(streak.longestStreak, currentStreak);
  const completedTimestamps = [...streak.completedTimestamps, timestamp].slice(-200);

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: today,
    activityDates,
    completedTimestamps,
  };
}

export function getDisplayStreak(streak: StreakState, now = new Date()): number {
  if (!streak.lastActiveDate) return 0;
  const today = getLocalDateString(now);
  const gap = diffDays(streak.lastActiveDate, today);
  return gap <= 1 ? streak.currentStreak : 0;
}

export function getWeeklyCompletedCount(streak: StreakState, now = new Date()): number {
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  return streak.completedTimestamps.filter((iso) => {
    const ms = Date.parse(iso);
    return Number.isFinite(ms) && ms >= sevenDaysAgoMs;
  }).length;
}
