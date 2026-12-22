import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Compass,
  Globe,
  Archive,
  Bookmark,
  StickyNote,
  BookMarked,
  CornerDownLeft,
} from 'lucide-react';
import { SPACES } from '../core/defaults';
import { t } from '../core/i18n';
import { getDomainLabel, searchBrowserBookmarks } from '../core/tabs';
import { runBrowserSearch } from '../core/search';
import type {
  AppState,
  BookmarkPreview,
  Locale,
  OpenTabPreview,
  SpaceId,
} from '../core/types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  state: AppState;
  openTabs: OpenTabPreview[];
  onSelectSpace: (space: SpaceId) => void;
  onOpenUrl: (url: string) => void;
  onFocusTab: (tabId: number) => void;
}

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  kind: 'space' | 'openTab' | 'savedTab' | 'bookmark' | 'note' | 'learning' | 'web';
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  locale,
  state,
  openTabs,
  onSelectSpace,
  onOpenUrl,
  onFocusTab,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkPreview[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setSelectedIndex(0);
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 10);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !query.trim()) {
      setBookmarks([]);
      return;
    }
    let active = true;
    searchBrowserBookmarks(query).then((res) => {
      if (active) setBookmarks(res);
    });
    return () => {
      active = false;
    };
  }, [open, query]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (...parts: Array<string | undefined>) =>
      !q || parts.some((p) => (p ?? '').toLowerCase().includes(q));

    const results: PaletteItem[] = [];

    // Spaces
    for (const sp of SPACES) {
      const label = t(locale, sp.labelKey);
      const desc = t(locale, sp.descKey);
      if (match(label, desc, sp.id)) {
        results.push({
          id: `space:${sp.id}`,
          group: t(locale, 'paletteGroupSpaces'),
          title: label,
          subtitle: desc,
          kind: 'space',
          action: () => {
            onSelectSpace(sp.id);
            onClose();
          },
        });
      }
    }

    // Quick Bookmarks (Speed Dial)
    for (const qb of state.quickBookmarks) {
      if (match(qb.title, qb.url, qb.spaceId)) {
        results.push({
          id: `qb:${qb.id}`,
          group: t(locale, 'speedDialTitle'),
          title: qb.title,
          subtitle: `${qb.spaceId} · ${getDomainLabel(qb.url)}`,
          kind: 'bookmark',
          action: () => {
            onOpenUrl(qb.url);
            onClose();
          },
        });
      }
    }

    // Open tabs
    for (const tab of openTabs) {
      if (match(tab.title, tab.url)) {
        results.push({
          id: `open:${tab.id}`,
          group: t(locale, 'paletteGroupOpenTabs'),
          title: tab.title,
          subtitle: getDomainLabel(tab.url),
          kind: 'openTab',
          action: () => {
            onFocusTab(tab.id);
            onClose();
          },
        });
      }
    }

    // Saved tabs across all spaces
    for (const session of state.sessions) {
      for (const tab of session.tabs) {
        if (match(tab.title, tab.url, session.title, session.spaceId)) {
          results.push({
            id: `saved:${tab.id}`,
            group: t(locale, 'paletteGroupSavedTabs'),
            title: tab.title,
            subtitle: `${session.title} · ${getDomainLabel(tab.url)}`,
            kind: 'savedTab',
            action: () => {
              onOpenUrl(tab.url);
              onClose();
            },
          });
        }
      }
    }

    // Browser bookmarks
    for (const bm of bookmarks) {
      results.push({
        id: `bm:${bm.id}`,
        group: t(locale, 'paletteGroupBookmarks'),
        title: bm.title,
        subtitle: getDomainLabel(bm.url),
        kind: 'bookmark',
        action: () => {
          onOpenUrl(bm.url);
          onClose();
        },
      });
    }

    // Learning queue
    for (const item of state.learningQueue) {
      if (match(item.title, item.url, item.spaceId)) {
        results.push({
          id: `learn:${item.id}`,
          group: t(locale, 'paletteGroupLearning'),
          title: item.title,
          subtitle: item.spaceId,
          kind: 'learning',
          action: () => {
            onSelectSpace(item.spaceId);
            if (item.url) onOpenUrl(item.url);
            onClose();
          },
        });
      }
    }

    // Quick notes
    for (const sp of SPACES) {
      const note = state.notes[sp.id];
      if (note && q && note.toLowerCase().includes(q)) {
        results.push({
          id: `note:${sp.id}`,
          group: t(locale, 'paletteGroupNotes'),
          title: t(locale, sp.labelKey),
          subtitle: note.slice(0, 90),
          kind: 'note',
          action: () => {
            onSelectSpace(sp.id);
            onClose();
          },
        });
      }
    }

    // Default browser web search option when user typed a query
    if (query.trim()) {
      const rawQuery = query.trim();
      results.push({
        id: `web:${rawQuery}`,
        group: t(locale, 'paletteGroupWeb'),
        title: t(locale, 'paletteSearchWebTitle', { q: rawQuery }),
        subtitle: t(locale, 'paletteSearchWebSub'),
        kind: 'web',
        action: () => {
          void runBrowserSearch(rawQuery, false);
          onClose();
        },
      });
    }

    return results.slice(0, 30);
  }, [query, locale, openTabs, state, bookmarks, onSelectSpace, onOpenUrl, onFocusTab, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[selectedIndex]) {
      e.preventDefault();
      items[selectedIndex].action();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  }

  function renderIcon(kind: PaletteItem['kind']) {
    switch (kind) {
      case 'space':
        return <Compass className="h-4 w-4 accent-text" aria-hidden="true" />;
      case 'openTab':
        return <Globe className="h-4 w-4 text-emerald-500" aria-hidden="true" />;
      case 'savedTab':
        return <Archive className="h-4 w-4 text-indigo-500" aria-hidden="true" />;
      case 'bookmark':
        return <Bookmark className="h-4 w-4 text-amber-500" aria-hidden="true" />;
      case 'learning':
        return <BookMarked className="h-4 w-4 accent-text" aria-hidden="true" />;
      case 'note':
        return <StickyNote className="h-4 w-4 text-secondary-token" aria-hidden="true" />;
      case 'web':
        return <Search className="h-4 w-4 accent-text" aria-hidden="true" />;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command Palette"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="max-h-[75vh] overflow-hidden"
    >
      <div className="flex items-center gap-2.5 border-b border-subtle-token px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-muted-token" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t(locale, 'palettePlaceholder')}
          className="flex-1 bg-transparent text-sm text-primary-token placeholder:text-muted-token focus:outline-none"
        />
        <kbd className="rounded border border-subtle-token surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-token">
          Esc
        </kbd>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="py-10 text-center text-xs text-muted-token">{t(locale, 'paletteEmpty')}</p>
        ) : (
          <ul role="listbox" className="space-y-0.5">
            {items.map((item, idx) => {
              const showGroup = idx === 0 || items[idx - 1].group !== item.group;
              const isSelected = idx === selectedIndex;
              return (
                <li key={item.id}>
                  {showGroup && (
                    <div className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-token">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.action}
                    className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      isSelected ? 'accent-bg-soft border' : 'border border-transparent hover-surface'
                    }`}
                  >
                    <span className="shrink-0">{renderIcon(item.kind)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-primary-token">{item.title}</p>
                      {item.subtitle && (
                        <p className="truncate text-[11px] text-muted-token">{item.subtitle}</p>
                      )}
                    </div>
                    {isSelected && (
                      <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted-token" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-subtle-token surface-muted px-4 py-2 text-[11px] text-muted-token">
        <span>{t(locale, 'paletteHintNavigate')}</span>
        <span>{t(locale, 'paletteHintOpen')}</span>
        <span>{t(locale, 'paletteHintClose')}</span>
      </div>
    </dialog>
  );
}
