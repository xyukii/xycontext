import { useState } from 'react';
import { CalendarClock, Clock, Plus, Trash2, Check } from 'lucide-react';
import { getLocalDateString } from '../core/defaults';
import { t } from '../core/i18n';
import type { DeadlineItem, Locale, ScheduleItem, SpaceId } from '../core/types';

interface ScheduleWidgetProps {
  locale: Locale;
  activeSpace: SpaceId;
  deadlines: DeadlineItem[];
  schedule: ScheduleItem[];
  onAddDeadline: (title: string, dueDate: string) => void;
  onToggleDeadline: (id: string) => void;
  onDeleteDeadline: (id: string) => void;
  onAddSchedule: (time: string, title: string) => void;
  onToggleSchedule: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
}

function getCountdownInfo(dueDate: string, locale: Locale): { label: string; urgent: boolean } {
  const today = getLocalDateString();
  const [y1, m1, d1] = today.split('-').map(Number);
  const [y2, m2, d2] = dueDate.split('-').map(Number);
  const diff = Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / (24 * 60 * 60 * 1000),
  );
  if (diff < 0) return { label: t(locale, 'overdue', { n: Math.abs(diff) }), urgent: true };
  if (diff === 0) return { label: t(locale, 'dueToday'), urgent: true };
  if (diff === 1) return { label: t(locale, 'dueTomorrow'), urgent: true };
  return { label: t(locale, 'dueInDays', { n: diff }), urgent: diff <= 3 };
}

export function ScheduleWidget({
  locale,
  activeSpace,
  deadlines,
  schedule,
  onAddDeadline,
  onToggleDeadline,
  onDeleteDeadline,
  onAddSchedule,
  onToggleSchedule,
  onDeleteSchedule,
}: ScheduleWidgetProps) {
  const [deadlineTitle, setDeadlineTitle] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return getLocalDateString(d);
  });

  const [schedTime, setSchedTime] = useState('09:00');
  const [schedTitle, setSchedTitle] = useState('');

  const today = getLocalDateString();
  const sortedDeadlines = [...deadlines].sort(
    (a, b) => Number(a.done) - Number(b.done) || a.dueDate.localeCompare(b.dueDate),
  );
  const todaySchedule = schedule
    .filter((s) => s.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  function handleDeadlineSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!deadlineTitle.trim() || !dueDate) return;
    onAddDeadline(deadlineTitle.trim(), dueDate);
    setDeadlineTitle('');
  }

  function handleScheduleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!schedTitle.trim() || !schedTime) return;
    onAddSchedule(schedTime, schedTitle.trim());
    setSchedTitle('');
  }

  return (
    <div className="space-y-4">
      {/* Deadlines Countdown */}
      <section className="surface-card rounded-2xl p-5" aria-labelledby="deadlines-heading">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 accent-text" aria-hidden="true" />
          <h2 id="deadlines-heading" className="text-sm font-semibold text-primary-token">
            {t(locale, 'deadlinesTitle')}
          </h2>
        </div>

        <form onSubmit={handleDeadlineSubmit} className="mt-3 space-y-2">
          <input
            type="text"
            value={deadlineTitle}
            onChange={(e) => setDeadlineTitle(e.target.value)}
            placeholder={t(locale, 'deadlineTitlePlaceholder')}
            className="w-full rounded-lg border border-subtle-token surface-muted px-3 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
              className="flex-1 rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-xs text-primary-token"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg border border-strong-token surface-card px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t(locale, 'addBtn')}
            </button>
          </div>
        </form>

        <ul className="mt-3 space-y-1.5">
          {sortedDeadlines.length === 0 ? (
            <li className="py-4 text-center text-xs text-muted-token">
              {t(locale, 'emptyDeadlines')}
            </li>
          ) : (
            sortedDeadlines.map((item) => {
              const info = getCountdownInfo(item.dueDate, locale);
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-subtle-token bg-[var(--bg-canvas)]/50 px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => onToggleDeadline(item.id)}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      item.done ? 'border-transparent accent-solid' : 'border-strong-token'
                    }`}
                    aria-label={item.title}
                  >
                    {item.done && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-medium ${
                        item.done ? 'text-muted-token line-through' : 'text-primary-token'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[10px] uppercase text-muted-token">
                      {item.spaceId} · {item.dueDate}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      item.done
                        ? 'surface-muted text-muted-token'
                        : info.urgent
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'surface-muted text-secondary-token'
                    }`}
                  >
                    {info.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteDeadline(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded p-1 text-muted-token hover-surface"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </section>

      {/* Today's Quick Schedule */}
      <section className="surface-card rounded-2xl p-5" aria-labelledby="schedule-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 accent-text" aria-hidden="true" />
            <h2 id="schedule-heading" className="text-sm font-semibold text-primary-token">
              {t(locale, 'scheduleTitle')}
            </h2>
          </div>
          <span className="text-[10px] uppercase tracking-wide text-muted-token">
            {activeSpace}
          </span>
        </div>

        <form onSubmit={handleScheduleSubmit} className="mt-3 flex gap-2">
          <input
            type="time"
            value={schedTime}
            onChange={(e) => setSchedTime(e.target.value)}
            aria-label="Time"
            className="w-24 rounded-lg border border-subtle-token surface-muted px-2 py-1.5 text-xs text-primary-token"
          />
          <input
            type="text"
            value={schedTitle}
            onChange={(e) => setSchedTitle(e.target.value)}
            placeholder={t(locale, 'schedulePlaceholder')}
            className="flex-1 rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <button
            type="submit"
            aria-label={t(locale, 'addBtn')}
            className="inline-flex items-center justify-center rounded-lg border border-strong-token surface-card px-2.5 py-1.5 text-xs font-medium text-primary-token hover-surface"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>

        <ul className="mt-3 space-y-1.5">
          {todaySchedule.length === 0 ? (
            <li className="py-4 text-center text-xs text-muted-token">
              {t(locale, 'emptySchedule')}
            </li>
          ) : (
            todaySchedule.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover-surface"
              >
                <span className="w-11 shrink-0 font-mono text-[11px] font-medium text-muted-token tabular-nums">
                  {item.time}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSchedule(item.id)}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    item.done ? 'border-transparent accent-solid' : 'border-strong-token'
                  }`}
                  aria-label={item.title}
                >
                  {item.done && <Check className="h-3 w-3" />}
                </button>
                <span
                  className={`flex-1 truncate text-xs ${
                    item.done ? 'text-muted-token line-through' : 'text-primary-token'
                  }`}
                >
                  {item.title}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteSchedule(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="rounded p-1 text-muted-token hover-surface"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
