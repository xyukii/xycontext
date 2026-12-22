import { useEffect, useState } from 'react';
import { Check, Play, Pause, RotateCcw, Target, Timer } from 'lucide-react';
import { t } from '../core/i18n';
import { computeRemainingSeconds, formatTimer } from '../core/pomodoro';
import type { DailyFocusState, Locale, PomodoroPhase, PomodoroState, SpaceId } from '../core/types';

interface FocusWidgetProps {
  locale: Locale;
  dailyFocus: DailyFocusState;
  pomodoro: PomodoroState;
  onUpdateFocusText: (id: SpaceId, text: string) => void;
  onToggleFocusDone: (id: SpaceId) => void;
  onPomodoroStart: () => void;
  onPomodoroPause: () => void;
  onPomodoroReset: (phase?: PomodoroPhase) => void;
  onPomodoroComplete: () => void;
}

const FOCUS_LABELS: Record<'kuliah' | 'kerja' | 'belajar', 'spaceKuliah' | 'spaceKerja' | 'spaceBelajar'> = {
  kuliah: 'spaceKuliah',
  kerja: 'spaceKerja',
  belajar: 'spaceBelajar',
};

const FOCUS_PLACEHOLDERS: Record<
  'kuliah' | 'kerja' | 'belajar',
  'focusPlaceholderKuliah' | 'focusPlaceholderKerja' | 'focusPlaceholderBelajar'
> = {
  kuliah: 'focusPlaceholderKuliah',
  kerja: 'focusPlaceholderKerja',
  belajar: 'focusPlaceholderBelajar',
};

export function FocusWidget({
  locale,
  dailyFocus,
  pomodoro,
  onUpdateFocusText,
  onToggleFocusDone,
  onPomodoroStart,
  onPomodoroPause,
  onPomodoroReset,
  onPomodoroComplete,
}: FocusWidgetProps) {
  const [remaining, setRemaining] = useState(() => computeRemainingSeconds(pomodoro));

  useEffect(() => {
    setRemaining(computeRemainingSeconds(pomodoro));
    if (pomodoro.status !== 'running') return;
    const id = setInterval(() => {
      const next = computeRemainingSeconds(pomodoro);
      setRemaining(next);
      if (next <= 0) {
        clearInterval(id);
        onPomodoroComplete();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [pomodoro, onPomodoroComplete]);

  const progress =
    pomodoro.durationSeconds > 0
      ? Math.min(100, Math.max(0, ((pomodoro.durationSeconds - remaining) / pomodoro.durationSeconds) * 100))
      : 0;

  return (
    <section className="grid gap-4 md:grid-cols-5" aria-label={t(locale, 'dailyFocusTitle')}>
      {/* Daily Top 3 */}
      <div className="surface-card rounded-2xl p-5 md:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 accent-text" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-primary-token">
              {t(locale, 'dailyFocusTitle')}
            </h2>
          </div>
          <span className="text-[11px] text-muted-token">{t(locale, 'dailyFocusSubtitle')}</span>
        </div>

        <ul className="mt-3.5 space-y-2.5">
          {dailyFocus.items.map((item) => {
            const area = item.id as 'kuliah' | 'kerja' | 'belajar';
            return (
              <li key={item.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  aria-label={t(locale, FOCUS_LABELS[area])}
                  onClick={() => onToggleFocusDone(item.id)}
                  className={`btn-press flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    item.done
                      ? 'animate-pop border-transparent accent-solid'
                      : 'border-strong-token surface-muted hover-surface'
                  }`}
                >
                  {item.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
                <span className="w-14 shrink-0 text-[11px] font-semibold uppercase tracking-wide text-muted-token">
                  {t(locale, FOCUS_LABELS[area])}
                </span>
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => onUpdateFocusText(item.id, e.target.value)}
                  placeholder={t(locale, FOCUS_PLACEHOLDERS[area])}
                  className={`flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs text-primary-token placeholder:text-muted-token focus:border-subtle-token focus:surface-muted ${
                    item.done ? 'line-through opacity-60' : ''
                  }`}
                />
              </li>
            );
          })}
        </ul>
      </div>

      {/* Pomodoro Timer */}
      <div className="surface-card flex flex-col justify-between rounded-2xl p-5 md:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 accent-text" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-primary-token">
              {t(locale, 'pomodoroTitle')}
            </h2>
            {pomodoro.status === 'running' && (
              <span
                className="animate-pulse-dot h-2 w-2 rounded-full accent-solid"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="flex gap-1">
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map((p) => {
              const labelKey =
                p === 'focus'
                  ? 'phaseFocus'
                  : p === 'shortBreak'
                    ? 'phaseShortBreak'
                    : 'phaseLongBreak';
              const active = pomodoro.phase === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPomodoroReset(p)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    active ? 'border accent-bg-soft' : 'text-muted-token hover-surface'
                  }`}
                >
                  {t(locale, labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="my-3 flex items-center justify-between gap-3">
          <div className="font-mono text-3xl font-semibold tracking-tight text-primary-token tabular-nums">
            {formatTimer(remaining)}
          </div>
          <div className="flex items-center gap-1.5">
            {pomodoro.status === 'running' ? (
              <button
                type="button"
                onClick={onPomodoroPause}
                className="btn-press inline-flex items-center gap-1 rounded-lg border border-strong-token surface-muted px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
              >
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                {t(locale, 'pause')}
              </button>
            ) : (
              <button
                type="button"
                onClick={onPomodoroStart}
                className="btn-press inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold accent-solid hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {t(locale, 'start')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onPomodoroReset(pomodoro.phase)}
              aria-label={t(locale, 'reset')}
              title={t(locale, 'reset')}
              className="rounded-lg border border-subtle-token p-1.5 text-secondary-token hover-surface"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <div className="h-1.5 w-full overflow-hidden rounded-full surface-muted">
            <div
              className="h-full rounded-full accent-solid transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-token">
            {t(locale, 'pomodoroDoneToday', { n: pomodoro.completedToday })}
          </p>
        </div>
      </div>
    </section>
  );
}
