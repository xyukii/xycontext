import { useState } from 'react';
import { Zap, Plus, X } from 'lucide-react';
import { t } from '../core/i18n';
import { getDomainLabel } from '../core/tabs';
import { FaviconImg } from './FaviconImg';
import type { Locale, QuickBookmark, SpaceId } from '../core/types';

interface QuickBookmarksBarProps {
  locale: Locale;
  activeSpace: SpaceId;
  isUnified?: boolean;
  bookmarks: QuickBookmark[];
  onAdd: (title: string, url: string) => void;
  onRemove: (id: string) => void;
  onOpen: (url: string) => void;
}

export function QuickBookmarksBar({
  locale,
  activeSpace,
  isUnified = false,
  bookmarks,
  onAdd,
  onRemove,
  onOpen,
}: QuickBookmarksBarProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const items = isUnified ? bookmarks : bookmarks.filter((b) => b.spaceId === activeSpace);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rawUrl = url.trim();
    if (!rawUrl) return;
    const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    onAdd(title.trim() || getDomainLabel(normalized), normalized);
    setTitle('');
    setUrl('');
    setShowForm(false);
  }

  return (
    <section className="surface-card rounded-2xl px-5 py-3.5" aria-labelledby="speed-dial-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
          <h2 id="speed-dial-heading" className="text-xs font-semibold text-primary-token">
            {t(locale, 'speedDialTitle')}
          </h2>
          <span className="rounded-full surface-muted px-1.5 py-0.5 text-[10px] font-medium text-secondary-token">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-press inline-flex items-center gap-1 rounded-lg border border-subtle-token px-2 py-1 text-[11px] font-medium text-secondary-token hover-surface"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          {t(locale, 'speedDialAdd')}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-2.5 flex flex-col gap-2 rounded-xl border border-subtle-token surface-muted p-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(locale, 'speedDialTitlePlaceholder')}
            className="sm:w-44 rounded-lg border border-subtle-token surface-card px-2.5 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t(locale, 'speedDialUrlPlaceholder')}
            required
            className="flex-1 rounded-lg border border-subtle-token surface-card px-2.5 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <button
            type="submit"
            className="rounded-lg border border-strong-token surface-card px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
          >
            {t(locale, 'addBtn')}
          </button>
        </form>
      )}

      {items.length === 0 ? (
        <p className="mt-2 text-[11px] text-muted-token">{t(locale, 'speedDialEmpty')}</p>
      ) : (
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="card-interactive group relative flex items-center rounded-xl border border-subtle-token bg-[var(--bg-canvas)]/60 hover-surface"
            >
              <button
                type="button"
                onClick={() => onOpen(item.url)}
                title={item.url}
                className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-subtle-token surface-card">
                  <FaviconImg src={item.favIconUrl} size={14} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-medium text-primary-token">
                    {item.title}
                  </span>
                  <span className="block truncate text-[10px] text-muted-token">
                    {isUnified ? `${item.spaceId} · ${getDomainLabel(item.url)}` : getDomainLabel(item.url)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`${t(locale, 'speedDialRemove')} ${item.title}`}
                className="mr-1 rounded p-1 text-muted-token opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover-surface"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
