import { useEffect, useState } from 'react';
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  Compass,
  LayoutGrid,
  Folder,
  Search,
  Settings,
} from 'lucide-react';
import { SPACES } from '../core/defaults';
import { t } from '../core/i18n';
import type { CustomSpace, Locale, SpaceId, WorkspaceMode } from '../core/types';

interface HeaderProps {
  activeSpace: SpaceId;
  customSpaces: CustomSpace[];
  workspaceMode: WorkspaceMode;
  locale: Locale;
  openTabsCount: number;
  onSelectSpace: (space: SpaceId) => void;
  onSelectUnified: () => void;
  onOpenPalette: () => void;
  onOpenSettings: () => void;
}

const SPACE_ICONS: Record<string, typeof Compass> = {
  kuliah: GraduationCap,
  kerja: Briefcase,
  belajar: BookOpen,
  umum: Compass,
};

export function Header({
  activeSpace,
  customSpaces,
  workspaceMode,
  locale,
  openTabsCount,
  onSelectSpace,
  onSelectUnified,
  onOpenPalette,
  onOpenSettings,
}: HeaderProps) {
  const isUnified = workspaceMode === 'unified';
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';
  const timeText = now.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' });
  const dateText = now.toLocaleDateString(dateLocale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <header className="sticky top-0 z-30 border-b border-subtle-token bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Clock */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e2438] shadow-sm">
            <span className="grid grid-cols-2 gap-0.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-[2px] bg-indigo-400" />
              <span className="h-2 w-2 rounded-[2px] bg-emerald-400" />
              <span className="h-2 w-2 rounded-[2px] bg-amber-400" />
              <span className="h-2 w-2 rounded-[2px] bg-slate-400" />
            </span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-primary-token">
              {t(locale, 'appName')}
            </span>
            <span className="hidden text-xs text-muted-token sm:inline">
              {dateText} · {timeText}
            </span>
          </div>
        </div>

        {/* Context Space Switcher */}
        <nav
          aria-label="Context Spaces"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-subtle-token surface-muted p-1"
        >
          <button
            type="button"
            aria-pressed={isUnified}
            onClick={onSelectUnified}
            title={`${t(locale, 'spaceAllTitle')} (Alt+0)`}
            className={`btn-press flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              isUnified
                ? 'surface-card text-primary-token border border-strong-token shadow-sm'
                : 'border border-transparent text-secondary-token hover-surface'
            }`}
          >
            <LayoutGrid
              className={`h-3.5 w-3.5 ${isUnified ? 'accent-text' : ''}`}
              aria-hidden="true"
            />
            <span>{t(locale, 'spaceAll')}</span>
          </button>
          <span className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          {SPACES.map((space) => {
            const Icon = SPACE_ICONS[space.id] ?? Folder;
            const isActive = !isUnified && activeSpace === space.id;
            return (
              <button
                key={space.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectSpace(space.id)}
                title={`${t(locale, space.labelKey)} — ${t(locale, space.descKey)} (Alt+${space.shortcut})`}
                className={`btn-press flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  isActive
                    ? 'surface-card text-primary-token border border-strong-token shadow-sm'
                    : 'border border-transparent text-secondary-token hover-surface'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${isActive ? 'accent-text' : ''}`}
                  aria-hidden="true"
                />
                <span>{t(locale, space.labelKey)}</span>
              </button>
            );
          })}
          {customSpaces.map((cs) => {
            const isActive = !isUnified && activeSpace === cs.id;
            return (
              <button
                key={cs.id}
                type="button"
                data-accent={cs.color}
                aria-pressed={isActive}
                onClick={() => onSelectSpace(cs.id)}
                title={cs.description || cs.label}
                className={`btn-press flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  isActive
                    ? 'surface-card text-primary-token border border-strong-token shadow-sm'
                    : 'border border-transparent text-secondary-token hover-surface'
                }`}
              >
                <Folder
                  className={`h-3.5 w-3.5 ${isActive ? 'accent-text' : ''}`}
                  aria-hidden="true"
                />
                <span>{cs.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions: Command Palette & Settings */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="flex items-center gap-2 rounded-lg border border-subtle-token surface-card px-3 py-1.5 text-xs text-secondary-token hover-surface transition-colors"
            aria-label={t(locale, 'searchTrigger')}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{t(locale, 'searchTrigger')}</span>
            <kbd className="rounded border border-subtle-token surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-token">
              Ctrl+K
            </kbd>
          </button>

          {openTabsCount > 0 && (
            <span className="hidden rounded-lg border border-subtle-token surface-muted px-2 py-1 text-[11px] text-secondary-token lg:inline-flex">
              {t(locale, 'openTabsCount', { n: openTabsCount })}
            </span>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t(locale, 'settings')}
            title={t(locale, 'settings')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle-token surface-card text-secondary-token hover-surface transition-colors"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
