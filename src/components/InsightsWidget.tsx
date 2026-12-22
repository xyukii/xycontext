import { BarChart3, Timer, BookCheck, Archive } from 'lucide-react';
import { t } from '../core/i18n';
import { getWeeklyCompletedCount } from '../core/streak';
import type { Locale, StreakState, WeeklyStats } from '../core/types';

interface InsightsWidgetProps {
  locale: Locale;
  streak: StreakState;
  weeklyStats: WeeklyStats;
}

export function InsightsWidget({ locale, streak, weeklyStats }: InsightsWidgetProps) {
  const weeklyLearning = getWeeklyCompletedCount(streak);

  const metrics = [
    {
      label: t(locale, 'insightsPomodoro'),
      value: weeklyStats.totalPomodorosCompleted,
      icon: Timer,
    },
    {
      label: t(locale, 'insightsLearning'),
      value: weeklyLearning,
      icon: BookCheck,
    },
    {
      label: t(locale, 'insightsTabs'),
      value: weeklyStats.totalTabsSaved,
      icon: Archive,
    },
  ];

  return (
    <section className="surface-card rounded-2xl p-5" aria-labelledby="insights-heading">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 accent-text" aria-hidden="true" />
        <h2 id="insights-heading" className="text-sm font-semibold text-primary-token">
          {t(locale, 'insightsTitle')}
        </h2>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="card-interactive rounded-xl border border-subtle-token bg-[var(--bg-canvas)]/60 p-2.5 text-center"
          >
            <Icon className="mx-auto h-3.5 w-3.5 accent-text" aria-hidden="true" />
            <p className="mt-1 font-mono text-lg font-semibold leading-none text-primary-token tabular-nums">
              {value}
            </p>
            <p className="mt-1 truncate text-[10px] text-muted-token">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
