import { getLocalDateString } from './defaults';
import type { PomodoroPhase, PomodoroState, SettingsState } from './types';

export function getPhaseDurationSeconds(phase: PomodoroPhase, settings: SettingsState): number {
  switch (phase) {
    case 'focus':
      return Math.max(1, settings.pomodoroFocusMinutes) * 60;
    case 'shortBreak':
      return Math.max(1, settings.pomodoroShortBreakMinutes) * 60;
    case 'longBreak':
      return Math.max(1, settings.pomodoroLongBreakMinutes) * 60;
  }
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeRemainingSeconds(pomodoro: PomodoroState, nowMs = Date.now()): number {
  if (pomodoro.status !== 'running' || !pomodoro.endsAt) {
    return Math.max(0, pomodoro.remainingSeconds);
  }
  return Math.max(0, Math.ceil((pomodoro.endsAt - nowMs) / 1000));
}

export function startPomodoro(pomodoro: PomodoroState, nowMs = Date.now()): PomodoroState {
  const remaining = pomodoro.status === 'paused' ? pomodoro.remainingSeconds : pomodoro.durationSeconds;
  return {
    ...pomodoro,
    status: 'running',
    remainingSeconds: remaining,
    endsAt: nowMs + remaining * 1000,
    date: getLocalDateString(new Date(nowMs)),
  };
}

export function pausePomodoro(pomodoro: PomodoroState, nowMs = Date.now()): PomodoroState {
  return {
    ...pomodoro,
    status: 'paused',
    remainingSeconds: computeRemainingSeconds(pomodoro, nowMs),
    endsAt: null,
  };
}

export function resetPomodoro(
  phase: PomodoroPhase,
  settings: SettingsState,
  completedToday: number,
): PomodoroState {
  const durationSeconds = getPhaseDurationSeconds(phase, settings);
  return {
    phase,
    status: 'idle',
    durationSeconds,
    remainingSeconds: durationSeconds,
    endsAt: null,
    completedToday,
    date: getLocalDateString(),
  };
}

export function completePomodoroPhase(
  pomodoro: PomodoroState,
  settings: SettingsState,
  nowMs = Date.now(),
): PomodoroState {
  const today = getLocalDateString(new Date(nowMs));
  const completedBase = pomodoro.date === today ? pomodoro.completedToday : 0;
  const completedToday = pomodoro.phase === 'focus' ? completedBase + 1 : completedBase;
  const nextPhase: PomodoroPhase =
    pomodoro.phase === 'focus'
      ? completedToday % 4 === 0
        ? 'longBreak'
        : 'shortBreak'
      : 'focus';
  const durationSeconds = getPhaseDurationSeconds(nextPhase, settings);
  return {
    phase: nextPhase,
    status: 'idle',
    durationSeconds,
    remainingSeconds: durationSeconds,
    endsAt: null,
    completedToday,
    date: today,
  };
}
