import { useState } from 'react';
import { BookMarked, Flame, StickyNote, Plus, Trash2, ExternalLink } from 'lucide-react';
import { t } from '../core/i18n';
import { getDisplayStreak, getWeeklyCompletedCount } from '../core/streak';
import type { LearningItem, LearningStatus, Locale, SpaceId, StreakState } from '../core/types';

interface LearningWidgetProps {
  locale: Locale;
  activeSpace: SpaceId;
  learningQueue: LearningItem[];
  note: string;
  streak: StreakState;
  onAddLearningItem: (title: string, url?: string) => void;
  onUpdateLearningStatus: (id: string, status: LearningStatus) => void;
  onDeleteLearningItem: (id: string) => void;
  onUpdateNote: (spaceId: SpaceId, value: string) => void;
  onOpenUrl: (url: string) => void;
}

const SPACE_LABEL_KEY: Record<SpaceId, 'spaceKuliah' | 'spaceKerja' | 'spaceBelajar' | 'spaceUmum'> = {
  kuliah: 'spaceKuliah',
  kerja: 'spaceKerja',
  belajar: 'spaceBelajar',
  umum: 'spaceUmum',
};

export function LearningWidget({
  locale,
  activeSpace,
  learningQueue,
  note,
  streak,
  onAddLearningItem,
  onUpdateLearningStatus,
  onDeleteLearningItem,
  onUpdateNote,
  onOpenUrl,
}: LearningWidgetProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [filter, setFilter] = useState<'all' | LearningStatus>('all');

  const displayStreak = getDisplayStreak(streak);
  const weeklyDone = getWeeklyCompletedCount(streak);

  const items = learningQueue
    .filter((i) => i.spaceId === activeSpace)
    .filter((i) => (filter === 'all' ? true : i.status === filter));

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const rawUrl = url.trim();
    const cleanUrl = rawUrl ? (/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : undefined;
    onAddLearningItem(title.trim(), cleanUrl);
    setTitle('');
    setUrl('');
  }

  return (
    <div className="space-y-4">
      {/* Learning Queue + Streak */}
      <section className="surface-card rounded-2xl p-5" aria-labelledby="learning-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 accent-text" aria-hidden="true" />
            <h2 id="learning-heading" className="text-sm font-semibold text-primary-token">
              {t(locale, 'learningTitle')}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border accent-bg-soft px-2 py-0.5 font-medium">
              <Flame className="h-3 w-3" aria-hidden="true" />
              {t(locale, 'streakLabel', { n: displayStreak })}
            </span>
            <span className="text-muted-token">
              {t(locale, 'weeklyDoneLabel', { n: weeklyDone })}
            </span>
          </div>
        </div>

        {/* Add form */}
        <form onSubmit={handleAdd} className="mt-3.5 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(locale, 'learningPlaceholder')}
            className="flex-1 rounded-lg border border-subtle-token surface-muted px-3 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t(locale, 'learningUrlPlaceholder')}
            className="sm:w-44 rounded-lg border border-subtle-token surface-muted px-3 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-strong-token surface-card px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t(locale, 'addBtn')}
          </button>
        </form>

        {/* Status filters */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'filterAll'],
              ['todo', 'statusTodo'],
              ['learning', 'statusLearning'],
              ['done', 'statusDone'],
            ] as const
          ).map(([key, labelKey]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                filter === key
                  ? 'border accent-bg-soft'
                  : 'text-secondary-token hover-surface border border-transparent'
              }`}
            >
              {t(locale, labelKey)}
            </button>
          ))}
        </div>

        {/* Queue list */}
        <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
          {items.length === 0 ? (
            <li className="py-5 text-center text-xs text-muted-token">
              {t(locale, 'emptyLearning')}
            </li>
          ) : (
            items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0 flex-1">
                  {item.url ? (
                    <button
                      type="button"
                      onClick={() => onOpenUrl(item.url!)}
                      className={`inline-flex max-w-full items-center gap-1.5 text-left text-xs font-medium hover:underline ${
                        item.status === 'done'
                          ? 'text-muted-token line-through'
                          : 'text-primary-token'
                      }`}
                    >
                      <ExternalLink className="h-3 w-3 shrink-0 text-muted-token" aria-hidden="true" />
                      <span className="truncate">{item.title}</span>
                    </button>
                  ) : (
                    <span
                      className={`block truncate text-xs font-medium ${
                        item.status === 'done'
                          ? 'text-muted-token line-through'
                          : 'text-primary-token'
                      }`}
                    >
                      {item.title}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label={`Status ${item.title}`}
                    value={item.status}
                    onChange={(e) =>
                      onUpdateLearningStatus(item.id, e.target.value as LearningStatus)
                    }
                    className="rounded-md border border-subtle-token surface-muted px-2 py-1 text-[11px] text-primary-token"
                  >
                    <option value="todo">{t(locale, 'statusTodo')}</option>
                    <option value="learning">{t(locale, 'statusLearning')}</option>
                    <option value="done">{t(locale, 'statusDone')}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteLearningItem(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded p-1 text-muted-token hover-surface"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      {/* Quick Notes per Space */}
      <section className="surface-card rounded-2xl p-5" aria-labelledby="notes-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StickyNote className="h-4 w-4 accent-text" aria-hidden="true" />
            <h2 id="notes-heading" className="text-sm font-semibold text-primary-token">
              {t(locale, 'notesTitle')}
            </h2>
          </div>
          <span className="text-[11px] text-muted-token">{t(locale, 'notesSaved')}</span>
        </div>
        <textarea
          value={note}
          onChange={(e) => onUpdateNote(activeSpace, e.target.value)}
          rows={5}
          placeholder={t(locale, 'notesPlaceholder', {
            space: t(locale, SPACE_LABEL_KEY[activeSpace]),
          })}
          className="mt-3 w-full resize-y rounded-xl border border-subtle-token surface-muted p-3 text-xs leading-relaxed text-primary-token placeholder:text-muted-token"
        />
      </section>
    </div>
  );
}
