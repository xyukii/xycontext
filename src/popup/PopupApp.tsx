import { useEffect, useState } from 'react';
import { Archive, BookMarked, ExternalLink, GraduationCap, Briefcase, BookOpen, Compass, Folder } from 'lucide-react';
import { createDefaultState, createId, SPACES } from '../core/defaults';
import { t } from '../core/i18n';
import { applyThemePreference, loadAppState, saveAppState } from '../core/storage';
import { isSaveableUrl, openUrlInNewTab, saveAndCollapseCurrentWindow } from '../core/tabs';
import type { AppState, SpaceId } from '../core/types';

const SPACE_ICONS: Record<string, typeof Compass> = {
  kuliah: GraduationCap,
  kerja: Briefcase,
  belajar: BookOpen,
  umum: Compass,
};

export function PopupApp() {
  const [state, setState] = useState<AppState>(() => createDefaultState());
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    (async () => {
      const loaded = await loadAppState();
      setState(loaded);
      applyThemePreference(loaded.settings.theme);
    })();
  }, []);

  const locale = state.settings.locale;
  const activeSpace = state.activeSpace;

  async function handleSelectSpace(space: SpaceId) {
    const next = { ...state, activeSpace: space };
    setState(next);
    await saveAppState(next);
  }

  async function handleSaveSession() {
    const { session } = await saveAndCollapseCurrentWindow(activeSpace, undefined, true);
    if (!session) {
      setStatus(t(locale, 'sessionNoTabsToast'));
      return;
    }
    const next = { ...state, sessions: [session, ...state.sessions] };
    setState(next);
    await saveAppState(next);
    const label = t(locale, SPACES.find((s) => s.id === activeSpace)!.labelKey);
    setStatus(t(locale, 'sessionSavedToast', { n: session.tabs.length, space: label }));
  }

  async function handleAddActiveTabToLearning() {
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      setStatus(t(locale, 'popupNoActiveTab'));
      return;
    }
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab || !isSaveableUrl(activeTab.url)) {
      setStatus(t(locale, 'popupNoActiveTab'));
      return;
    }
    const next: AppState = {
      ...state,
      learningQueue: [
        {
          id: createId('learn'),
          spaceId: activeSpace,
          title: activeTab.title?.trim() || activeTab.url,
          url: activeTab.url,
          status: 'todo',
          createdAt: new Date().toISOString(),
        },
        ...state.learningQueue,
      ],
    };
    setState(next);
    await saveAppState(next);
    setStatus(t(locale, 'popupAddedLearning'));
  }

  async function handleOpenDashboard() {
    const url =
      typeof chrome !== 'undefined' && chrome.runtime?.getURL
        ? chrome.runtime.getURL('newtab.html')
        : 'newtab.html';
    await openUrlInNewTab(url, true);
  }

  return (
    <div data-space={activeSpace} className="p-4 text-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1e2438]">
          <span className="grid grid-cols-2 gap-0.5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-[1px] bg-indigo-400" />
            <span className="h-1.5 w-1.5 rounded-[1px] bg-emerald-400" />
            <span className="h-1.5 w-1.5 rounded-[1px] bg-amber-400" />
            <span className="h-1.5 w-1.5 rounded-[1px] bg-slate-400" />
          </span>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-primary-token">{t(locale, 'appName')}</h1>
          <p className="text-[11px] text-muted-token">{t(locale, 'popupSubtitle')}</p>
        </div>
      </div>

      {/* Space quick switcher */}
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {SPACES.map((space) => {
          const Icon = SPACE_ICONS[space.id] ?? Folder;
          const active = space.id === activeSpace;
          return (
            <button
              key={space.id}
              type="button"
              onClick={() => void handleSelectSpace(space.id)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'accent-bg-soft'
                  : 'border-subtle-token surface-card text-secondary-token hover-surface'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t(locale, space.labelKey)}
            </button>
          );
        })}
        {state.customSpaces.map((cs) => {
          const active = cs.id === activeSpace;
          return (
            <button
              key={cs.id}
              type="button"
              data-accent={cs.color}
              onClick={() => void handleSelectSpace(cs.id)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'accent-bg-soft'
                  : 'border-subtle-token surface-card text-secondary-token hover-surface'
              }`}
            >
              <Folder className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="truncate">{cs.label}</span>
            </button>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="mt-3 space-y-2">
        <button
          type="button"
          onClick={() => void handleSaveSession()}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-semibold accent-solid hover:opacity-90"
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          {t(locale, 'popupSaveSession')}
        </button>

        <button
          type="button"
          onClick={() => void handleAddActiveTabToLearning()}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-strong-token surface-card px-3 py-2 font-medium text-primary-token hover-surface"
        >
          <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
          {t(locale, 'popupAddLearning')}
        </button>

        <button
          type="button"
          onClick={() => void handleOpenDashboard()}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-subtle-token surface-muted px-3 py-2 font-medium text-secondary-token hover-surface"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {t(locale, 'popupOpenDashboard')}
        </button>
      </div>

      {status && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-lg border border-subtle-token surface-muted px-2.5 py-2 text-[11px] text-primary-token"
        >
          {status}
        </p>
      )}
    </div>
  );
}
