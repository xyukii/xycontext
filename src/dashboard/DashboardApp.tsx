import { useCallback, useEffect, useState } from 'react';
import { Sparkles, Rocket } from 'lucide-react';
import { Header } from '../components/Header';
import { WebSearchBar } from '../components/WebSearchBar';
import { QuickBookmarksBar } from '../components/QuickBookmarksBar';
import { TabManagerPanel } from '../components/TabManagerPanel';
import { FocusWidget } from '../components/FocusWidget';
import { LearningWidget } from '../components/LearningWidget';
import { ScheduleWidget } from '../components/ScheduleWidget';
import { InsightsWidget } from '../components/InsightsWidget';
import { CommandPalette } from '../components/CommandPalette';
import { SettingsDialog } from '../components/SettingsDialog';
import { Toast, type ToastMessage } from '../components/Toast';
import {
  createDefaultState,
  createId,
  createSampleState,
  getLocalDateString,
  getSpaceAccent,
  SPACES,
} from '../core/defaults';
import {
  applyThemePreference,
  loadAppState,
  saveAppState,
  subscribeAppState,
} from '../core/storage';
import {
  dedupeTabItems,
  focusOpenTab,
  formatSessionAsMarkdown,
  getDomainLabel,
  openUrlInNewTab,
  queryOpenTabsInCurrentWindow,
  saveAndCollapseCurrentWindow,
} from '../core/tabs';
import {
  completePomodoroPhase,
  getPhaseDurationSeconds,
  pausePomodoro,
  resetPomodoro,
  startPomodoro,
} from '../core/pomodoro';
import { recordLearningCompletion } from '../core/streak';
import { downloadTextFile, parseAndValidateBackup, serializeBackup } from '../core/backup';
import { t } from '../core/i18n';
import type {
  AppState,
  FocusBlockerState,
  LearningStatus,
  OpenTabPreview,
  PomodoroPhase,
  SettingsState,
  SpaceAccent,
  SpaceId,
  TabSession,
} from '../core/types';

async function notifyServiceWorker(message: Record<string, unknown>) {
  if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
    try {
      await chrome.runtime.sendMessage(message);
    } catch {
      // Ignore if SW is temporarily unavailable
    }
  }
}

export function DashboardApp() {
  const [state, setState] = useState<AppState>(() => createDefaultState());
  const [loaded, setLoaded] = useState(false);
  const [openTabs, setOpenTabs] = useState<OpenTabPreview[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = createId('toast');
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3500);
  }, []);

  const persist = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      void saveAppState(next);
      return next;
    });
  }, []);

  // Load initial state & open tabs
  useEffect(() => {
    let active = true;
    (async () => {
      const initial = await loadAppState();
      if (!active) return;
      setState(initial);
      applyThemePreference(initial.settings.theme);
      setLoaded(true);
      const tabs = await queryOpenTabsInCurrentWindow();
      if (active) setOpenTabs(tabs);
    })();

    const unsubscribe = subscribeAppState((next) => {
      setState(next);
      applyThemePreference(next.settings.theme);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Keyboard shortcuts: Ctrl+K / Cmd+K for Command Palette, Alt+0 for All Workspaces, Alt+1..4 for Spaces
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        void queryOpenTabsInCurrentWindow().then(setOpenTabs);
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === '0') {
          e.preventDefault();
          persist((prev) => ({
            ...prev,
            settings: { ...prev.settings, workspaceMode: 'unified' },
          }));
          return;
        }
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx >= 0 && SPACES[idx]) {
          e.preventDefault();
          persist((prev) => ({
            ...prev,
            activeSpace: SPACES[idx].id,
            settings: { ...prev.settings, workspaceMode: 'split' },
          }));
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [persist]);

  const locale = state.settings.locale;
  const activeSpace = state.activeSpace;
  const workspaceMode = state.settings.workspaceMode;
  const isUnified = workspaceMode === 'unified';
  const targetWriteSpace: SpaceId = isUnified ? 'umum' : activeSpace;
  const spaceDef = SPACES.find((s) => s.id === activeSpace);
  const customSpaceDef = state.customSpaces.find((s) => s.id === activeSpace);
  const activeSpaceLabel = spaceDef
    ? t(locale, spaceDef.labelKey)
    : customSpaceDef?.label ?? activeSpace;
  const activeSpaceDesc = spaceDef
    ? t(locale, spaceDef.descKey)
    : customSpaceDef?.description ?? '';
  const activeAccent = isUnified ? 'slate' : getSpaceAccent(activeSpace, state.customSpaces);

  // Handlers: Spaces & Unified Mode
  const handleSelectSpace = useCallback(
    (space: SpaceId) => {
      persist((prev) => ({
        ...prev,
        activeSpace: space,
        settings: { ...prev.settings, workspaceMode: 'split' },
      }));
    },
    [persist],
  );

  const handleSelectUnified = useCallback(() => {
    persist((prev) => ({
      ...prev,
      settings: { ...prev.settings, workspaceMode: 'unified' },
    }));
  }, [persist]);

  // Handlers: Tab Manager
  const handleSaveAndCollapse = useCallback(
    async (customTitle: string) => {
      const { session, duplicatesRemoved } = await saveAndCollapseCurrentWindow(
        targetWriteSpace,
        customTitle,
        true,
      );
      if (!session) {
        showToast(t(locale, 'sessionNoTabsToast'), 'info');
        return;
      }
      persist((prev) => ({
        ...prev,
        sessions: [session, ...prev.sessions],
        weeklyStats: {
          ...prev.weeklyStats,
          totalTabsSaved: prev.weeklyStats.totalTabsSaved + session.tabs.length,
        },
      }));
      const targetDef = SPACES.find((s) => s.id === targetWriteSpace);
      const targetCustom = state.customSpaces.find((s) => s.id === targetWriteSpace);
      const spaceName = targetDef
        ? t(locale, targetDef.labelKey)
        : targetCustom?.label ?? targetWriteSpace;
      const baseMsg = t(locale, 'sessionSavedToast', { n: session.tabs.length, space: spaceName });
      const extra =
        duplicatesRemoved > 0
          ? ` ${t(locale, 'sessionDedupeRemoved', { n: duplicatesRemoved })}`
          : '';
      showToast(baseMsg + extra, 'success');
      const tabs = await queryOpenTabsInCurrentWindow();
      setOpenTabs(tabs);
    },
    [targetWriteSpace, locale, state.customSpaces, persist, showToast],
  );

  const handleAddManualTab = useCallback(
    (url: string, title: string, customSessionTitle?: string) => {
      const now = new Date().toISOString();
      const newTab = {
        id: createId('tab'),
        title: title || getDomainLabel(url),
        url,
        savedAt: now,
      };
      persist((prev) => {
        const writeSpace: SpaceId = prev.settings.workspaceMode === 'unified' ? 'umum' : prev.activeSpace;
        const existing = prev.sessions.find((s) => s.spaceId === writeSpace && !s.locked);
        if (existing) {
          return {
            ...prev,
            sessions: prev.sessions.map((s) =>
              s.id === existing.id
                ? { ...s, tabs: [newTab, ...s.tabs], updatedAt: now }
                : s,
            ),
          };
        }
        const created: TabSession = {
          id: createId('sess'),
          spaceId: writeSpace,
          title:
            customSessionTitle ||
            new Date().toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
              day: 'numeric',
              month: 'short',
            }),
          tabs: [newTab],
          locked: false,
          createdAt: now,
          updatedAt: now,
        };
        return { ...prev, sessions: [created, ...prev.sessions] };
      });
    },
    [locale, persist],
  );

  const handleRestoreSession = useCallback(async (session: TabSession) => {
    for (const tab of session.tabs) {
      await openUrlInNewTab(tab.url, false);
    }
  }, []);

  const handleToggleLock = useCallback(
    (sessionId: string) => {
      persist((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId ? { ...s, locked: !s.locked, updatedAt: new Date().toISOString() } : s,
        ),
      }));
    },
    [persist],
  );

  const handleDedupeSession = useCallback(
    (sessionId: string) => {
      let removedCount = 0;
      persist((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => {
          if (s.id !== sessionId) return s;
          const { unique, removed } = dedupeTabItems(s.tabs);
          removedCount = removed;
          return { ...s, tabs: unique, updatedAt: new Date().toISOString() };
        }),
      }));
      if (removedCount > 0) {
        showToast(t(locale, 'sessionDedupeRemoved', { n: removedCount }), 'info');
      }
    },
    [locale, persist, showToast],
  );

  const handleRemoveTabFromSession = useCallback(
    (sessionId: string, tabId: string) => {
      persist((prev) => ({
        ...prev,
        sessions: prev.sessions
          .map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  tabs: s.tabs.filter((tab) => tab.id !== tabId),
                  updatedAt: new Date().toISOString(),
                }
              : s,
          )
          .filter((s) => s.tabs.length > 0 || s.locked),
      }));
    },
    [persist],
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      persist((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => !(s.id === sessionId && !s.locked)),
      }));
    },
    [persist],
  );

  const handleRenameSession = useCallback(
    (sessionId: string, newTitle: string) => {
      persist((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId ? { ...s, title: newTitle, updatedAt: new Date().toISOString() } : s,
        ),
      }));
    },
    [persist],
  );

  const handleMoveSessionSpace = useCallback(
    (sessionId: string, targetSpace: SpaceId) => {
      const targetDef = SPACES.find((s) => s.id === targetSpace);
      const targetCustom = state.customSpaces.find((s) => s.id === targetSpace);
      const targetLabel = targetDef
        ? t(locale, targetDef.labelKey)
        : targetCustom?.label ?? targetSpace;
      persist((prev) => ({
        ...prev,
        activeSpace: prev.settings.workspaceMode === 'unified' ? prev.activeSpace : targetSpace,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId
            ? { ...s, spaceId: targetSpace, updatedAt: new Date().toISOString() }
            : s,
        ),
      }));
      showToast(t(locale, 'movedSessionToast', { space: targetLabel }), 'info');
    },
    [locale, state.customSpaces, persist, showToast],
  );

  const handleMoveTabBetweenSessions = useCallback(
    (sourceSessionId: string, tabId: string, targetSessionId: string) => {
      if (sourceSessionId === targetSessionId) return;
      const now = new Date().toISOString();
      persist((prev) => {
        const source = prev.sessions.find((s) => s.id === sourceSessionId);
        const tab = source?.tabs.find((item) => item.id === tabId);
        if (!source || !tab || source.locked) return prev;
        return {
          ...prev,
          sessions: prev.sessions
            .map((s) => {
              if (s.id === sourceSessionId) {
                return {
                  ...s,
                  tabs: s.tabs.filter((item) => item.id !== tabId),
                  updatedAt: now,
                };
              }
              if (s.id === targetSessionId) {
                return {
                  ...s,
                  tabs: [tab, ...s.tabs],
                  updatedAt: now,
                };
              }
              return s;
            })
            .filter((s) => s.tabs.length > 0 || s.locked),
        };
      });
    },
    [persist],
  );

  const handleLaunchSpaceMode = useCallback(async () => {
    const lockedSessions = isUnified
      ? state.sessions.filter((s) => s.locked)
      : state.sessions.filter((s) => s.spaceId === activeSpace && s.locked);
    const tabsToOpen = lockedSessions.flatMap((s) => s.tabs);
    for (const tab of tabsToOpen) {
      await openUrlInNewTab(tab.url, false);
    }
    const spaceName = isUnified ? t(locale, 'spaceAllTitle') : activeSpaceLabel;
    if (tabsToOpen.length > 0) {
      showToast(t(locale, 'launchModeToast', { space: spaceName, n: tabsToOpen.length }), 'success');
    } else {
      showToast(t(locale, 'launchModeEmptyToast', { space: spaceName }), 'info');
    }
  }, [activeSpace, isUnified, locale, activeSpaceLabel, state.sessions, showToast]);

  const handleCopySessionMarkdown = useCallback(
    async (session: TabSession) => {
      const md = formatSessionAsMarkdown(session);
      try {
        await navigator.clipboard.writeText(md);
        showToast(t(locale, 'copiedMarkdownToast'), 'success');
      } catch {
        showToast(t(locale, 'copiedMarkdownToast'), 'info');
      }
    },
    [locale, showToast],
  );

  // Handlers: Quick Bookmarks / Speed Dial
  const handleAddQuickBookmark = useCallback(
    (title: string, url: string) => {
      persist((prev) => ({
        ...prev,
        quickBookmarks: [
          ...prev.quickBookmarks,
          {
            id: createId('qb'),
            spaceId: prev.settings.workspaceMode === 'unified' ? 'umum' : prev.activeSpace,
            title,
            url,
          },
        ],
      }));
    },
    [persist],
  );

  const handleRemoveQuickBookmark = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        quickBookmarks: prev.quickBookmarks.filter((b) => b.id !== id),
      }));
    },
    [persist],
  );

  // Handlers: Onboarding & Sample Data
  const handleLoadSampleData = useCallback(() => {
    persist((prev) => {
      const sample = createSampleState(prev.settings.locale);
      return {
        ...sample,
        settings: {
          ...prev.settings,
          onboardingDismissed: true,
        },
      };
    });
    showToast(t(locale, 'sampleLoadedToast'), 'success');
  }, [locale, persist, showToast]);

  const handleDismissOnboarding = useCallback(() => {
    persist((prev) => ({
      ...prev,
      settings: { ...prev.settings, onboardingDismissed: true },
    }));
  }, [persist]);

  // Handlers: Daily Focus & Pomodoro
  const handleUpdateFocusText = useCallback(
    (id: SpaceId, text: string) => {
      persist((prev) => ({
        ...prev,
        dailyFocus: {
          ...prev.dailyFocus,
          items: prev.dailyFocus.items.map((item) =>
            item.id === id ? { ...item, text } : item,
          ),
        },
      }));
    },
    [persist],
  );

  const handleToggleFocusDone = useCallback(
    (id: SpaceId) => {
      persist((prev) => ({
        ...prev,
        dailyFocus: {
          ...prev.dailyFocus,
          items: prev.dailyFocus.items.map((item) =>
            item.id === id ? { ...item, done: !item.done } : item,
          ),
        },
      }));
    },
    [persist],
  );

  const handlePomodoroStart = useCallback(() => {
    persist((prev) => {
      const nextPomo = startPomodoro(prev.pomodoro);
      void notifyServiceWorker({ type: 'POMODORO_SCHEDULE', endsAt: nextPomo.endsAt, phase: nextPomo.phase });
      return { ...prev, pomodoro: nextPomo };
    });
  }, [persist]);

  const handlePomodoroPause = useCallback(() => {
    persist((prev) => {
      void notifyServiceWorker({ type: 'POMODORO_CLEAR' });
      return { ...prev, pomodoro: pausePomodoro(prev.pomodoro) };
    });
  }, [persist]);

  const handlePomodoroReset = useCallback(
    (phase?: PomodoroPhase) => {
      persist((prev) => {
        void notifyServiceWorker({ type: 'POMODORO_CLEAR' });
        return {
          ...prev,
          pomodoro: resetPomodoro(
            phase ?? prev.pomodoro.phase,
            prev.settings,
            prev.pomodoro.completedToday,
          ),
        };
      });
    },
    [persist],
  );

  const handlePomodoroComplete = useCallback(() => {
    persist((prev) => {
      void notifyServiceWorker({ type: 'POMODORO_CLEAR' });
      const wasFocus = prev.pomodoro.phase === 'focus';
      return {
        ...prev,
        pomodoro: completePomodoroPhase(prev.pomodoro, prev.settings),
        weeklyStats: wasFocus
          ? {
              ...prev.weeklyStats,
              totalPomodorosCompleted: prev.weeklyStats.totalPomodorosCompleted + 1,
            }
          : prev.weeklyStats,
      };
    });
  }, [persist]);

  // Handlers: Learning Queue, Notes & Streak
  const handleAddLearningItem = useCallback(
    (title: string, url?: string) => {
      persist((prev) => ({
        ...prev,
        learningQueue: [
          {
            id: createId('learn'),
            spaceId: prev.settings.workspaceMode === 'unified' ? 'umum' : prev.activeSpace,
            title,
            url,
            status: 'todo',
            createdAt: new Date().toISOString(),
          },
          ...prev.learningQueue,
        ],
      }));
    },
    [persist],
  );

  const handleUpdateLearningStatus = useCallback(
    (id: string, status: LearningStatus) => {
      persist((prev) => {
        const target = prev.learningQueue.find((i) => i.id === id);
        const becameDone = target && target.status !== 'done' && status === 'done';
        return {
          ...prev,
          learningQueue: prev.learningQueue.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status,
                  completedAt: status === 'done' ? new Date().toISOString() : i.completedAt,
                }
              : i,
          ),
          streak: becameDone ? recordLearningCompletion(prev.streak) : prev.streak,
        };
      });
    },
    [persist],
  );

  const handleDeleteLearningItem = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        learningQueue: prev.learningQueue.filter((i) => i.id !== id),
      }));
    },
    [persist],
  );

  const handleUpdateNote = useCallback(
    (spaceId: SpaceId, value: string) => {
      persist((prev) => ({
        ...prev,
        notes: { ...prev.notes, [spaceId]: value },
      }));
    },
    [persist],
  );

  // Handlers: Deadlines & Schedule
  const handleAddDeadline = useCallback(
    (title: string, dueDate: string) => {
      persist((prev) => ({
        ...prev,
        deadlines: [
          ...prev.deadlines,
          {
            id: createId('dl'),
            spaceId: prev.settings.workspaceMode === 'unified' ? 'umum' : prev.activeSpace,
            title,
            dueDate,
            done: false,
          },
        ],
      }));
    },
    [persist],
  );

  const handleToggleDeadline = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        deadlines: prev.deadlines.map((d) => (d.id === id ? { ...d, done: !d.done } : d)),
      }));
    },
    [persist],
  );

  const handleDeleteDeadline = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        deadlines: prev.deadlines.filter((d) => d.id !== id),
      }));
    },
    [persist],
  );

  const handleAddSchedule = useCallback(
    (time: string, title: string) => {
      persist((prev) => ({
        ...prev,
        schedule: [
          ...prev.schedule,
          {
            id: createId('sch'),
            spaceId: prev.settings.workspaceMode === 'unified' ? 'umum' : prev.activeSpace,
            time,
            title,
            done: false,
            date: getLocalDateString(),
          },
        ],
      }));
    },
    [persist],
  );

  const handleToggleSchedule = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        schedule: prev.schedule.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
      }));
    },
    [persist],
  );

  const handleDeleteSchedule = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        schedule: prev.schedule.filter((s) => s.id !== id),
      }));
    },
    [persist],
  );

  // Handlers: Settings & Backup
  const handleUpdateSettings = useCallback(
    (patch: Partial<SettingsState>) => {
      persist((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        if (patch.theme) applyThemePreference(patch.theme);
        const pomodoro =
          prev.pomodoro.status === 'idle'
            ? {
                ...prev.pomodoro,
                durationSeconds: getPhaseDurationSeconds(prev.pomodoro.phase, nextSettings),
                remainingSeconds: getPhaseDurationSeconds(prev.pomodoro.phase, nextSettings),
              }
            : prev.pomodoro;
        return { ...prev, settings: nextSettings, pomodoro };
      });
    },
    [persist],
  );

  const handleExportBackup = useCallback(() => {
    const filename = `xycontext-backup-${getLocalDateString()}.json`;
    downloadTextFile(filename, serializeBackup(state));
    showToast(t(locale, 'exportSuccess'), 'success');
  }, [state, locale, showToast]);

  const handleImportBackup = useCallback(
    async (file: File) => {
      const text = await file.text();
      const restored = parseAndValidateBackup(text);
      if (!restored) {
        showToast(t(locale, 'importInvalid'), 'warn');
        return;
      }
      persist(() => restored);
      applyThemePreference(restored.settings.theme);
      showToast(t(locale, 'importSuccess'), 'success');
    },
    [locale, persist, showToast],
  );

  const handleResetAllData = useCallback(() => {
    const fresh = createDefaultState();
    persist(() => fresh);
    applyThemePreference(fresh.settings.theme);
    void notifyServiceWorker({ type: 'POMODORO_CLEAR' });
  }, [persist]);

  const handleAddCustomSpace = useCallback(
    (label: string, description: string, color: SpaceAccent) => {
      const id = createId('sp');
      persist((prev) => ({
        ...prev,
        customSpaces: [...prev.customSpaces, { id, label, description, color }],
        notes: { ...prev.notes, [id]: '' },
      }));
      showToast(t(locale, 'customSpaceAdded', { name: label }), 'success');
    },
    [locale, persist, showToast],
  );

  const handleDeleteCustomSpace = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        activeSpace: prev.activeSpace === id ? 'umum' : prev.activeSpace,
        customSpaces: prev.customSpaces.filter((c) => c.id !== id),
        sessions: prev.sessions.map((s) => (s.spaceId === id ? { ...s, spaceId: 'umum' } : s)),
        quickBookmarks: prev.quickBookmarks.map((b) =>
          b.spaceId === id ? { ...b, spaceId: 'umum' } : b,
        ),
        learningQueue: prev.learningQueue.map((l) =>
          l.spaceId === id ? { ...l, spaceId: 'umum' } : l,
        ),
      }));
      showToast(t(locale, 'customSpaceDeleted'), 'info');
    },
    [locale, persist, showToast],
  );

  const handleUpdateFocusBlocker = useCallback(
    (patch: Partial<FocusBlockerState>) => {
      persist((prev) => ({
        ...prev,
        focusBlocker: { ...prev.focusBlocker, ...patch },
      }));
    },
    [persist],
  );

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xs text-muted-token">
        XYContext...
      </div>
    );
  }

  return (
    <div
      data-space={isUnified ? 'umum' : activeSpace}
      data-accent={activeAccent}
      className="space-theme-transition min-h-screen pb-14"
    >
      <Header
        activeSpace={activeSpace}
        customSpaces={state.customSpaces}
        workspaceMode={workspaceMode}
        locale={locale}
        openTabsCount={openTabs.length}
        onSelectSpace={handleSelectSpace}
        onSelectUnified={handleSelectUnified}
        onOpenPalette={() => {
          void queryOpenTabsInCurrentWindow().then(setOpenTabs);
          setPaletteOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main key={isUnified ? 'unified' : activeSpace} className="mx-auto max-w-7xl space-y-5 px-4 pt-6 sm:px-6">
        {/* Active space intro line */}
        <div className="animate-rise flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary-token">
              {isUnified ? t(locale, 'spaceAllTitle') : activeSpaceLabel}
            </h1>
            <p className="mt-0.5 text-xs text-secondary-token">
              {isUnified
                ? `${t(locale, 'spaceAllDesc')} ${t(locale, 'unifiedDefaultNote')}`
                : activeSpaceDesc}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden text-[11px] text-muted-token md:block">{t(locale, 'tagline')}</p>
            <button
              type="button"
              onClick={() => void handleLaunchSpaceMode()}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border accent-bg-soft px-3 py-1.5 text-xs font-medium hover:opacity-90"
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              {t(locale, 'launchModeBtn', {
                space: isUnified ? t(locale, 'spaceAll') : activeSpaceLabel,
              })}
            </button>
          </div>
        </div>

        {/* Onboarding Banner (shown once while workspace is empty) */}
        {!state.settings.onboardingDismissed &&
          state.sessions.length === 0 &&
          state.quickBookmarks.length === 0 &&
          state.learningQueue.length === 0 && (
            <section
              aria-label={t(locale, 'onboardingTitle')}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border accent-bg-soft px-5 py-3.5"
            >
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold text-primary-token">
                    {t(locale, 'onboardingTitle')}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-secondary-token">
                    {t(locale, 'onboardingDesc')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleData}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold accent-solid hover:opacity-90"
                >
                  {t(locale, 'loadSampleData')}
                </button>
                <button
                  type="button"
                  onClick={handleDismissOnboarding}
                  className="rounded-lg border border-subtle-token surface-card px-3 py-1.5 text-xs font-medium text-secondary-token hover-surface"
                >
                  {t(locale, 'startBlank')}
                </button>
              </div>
            </section>
          )}

        {/* Browser default search engine bar */}
        <div className="animate-rise">
          <WebSearchBar locale={locale} />
        </div>

        {/* Quick Bookmarks / Speed Dial per Space */}
        <div className="animate-rise-delay-1">
          <QuickBookmarksBar
            locale={locale}
            activeSpace={activeSpace}
            isUnified={isUnified}
            bookmarks={state.quickBookmarks}
            onAdd={handleAddQuickBookmark}
            onRemove={handleRemoveQuickBookmark}
            onOpen={(url) => void openUrlInNewTab(url, true)}
          />
        </div>

        {/* Daily Focus + Pomodoro */}
        <div className="animate-rise-delay-2">
          <FocusWidget
            locale={locale}
            dailyFocus={state.dailyFocus}
            pomodoro={state.pomodoro}
            onUpdateFocusText={handleUpdateFocusText}
            onToggleFocusDone={handleToggleFocusDone}
            onPomodoroStart={handlePomodoroStart}
            onPomodoroPause={handlePomodoroPause}
            onPomodoroReset={handlePomodoroReset}
            onPomodoroComplete={handlePomodoroComplete}
          />
        </div>

        {/* Main 2-column Bento layout */}
        <div className="animate-rise-delay-3 grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <TabManagerPanel
              locale={locale}
              activeSpace={activeSpace}
              customSpaces={state.customSpaces}
              isUnified={isUnified}
              sessions={state.sessions}
              onSaveAndCollapse={handleSaveAndCollapse}
              onAddManualTab={handleAddManualTab}
              onRestoreTab={(url) => void openUrlInNewTab(url, true)}
              onRestoreSession={(session) => void handleRestoreSession(session)}
              onRenameSession={handleRenameSession}
              onMoveSessionSpace={handleMoveSessionSpace}
              onMoveTabBetweenSessions={handleMoveTabBetweenSessions}
              onCopySessionMarkdown={(session) => void handleCopySessionMarkdown(session)}
              onToggleLock={handleToggleLock}
              onDedupeSession={handleDedupeSession}
              onRemoveTabFromSession={handleRemoveTabFromSession}
              onDeleteSession={handleDeleteSession}
            />

            <LearningWidget
              locale={locale}
              activeSpace={activeSpace}
              customSpaces={state.customSpaces}
              isUnified={isUnified}
              learningQueue={state.learningQueue}
              note={state.notes[activeSpace] ?? ''}
              notes={state.notes}
              streak={state.streak}
              onAddLearningItem={handleAddLearningItem}
              onUpdateLearningStatus={handleUpdateLearningStatus}
              onDeleteLearningItem={handleDeleteLearningItem}
              onUpdateNote={handleUpdateNote}
              onOpenUrl={(url) => void openUrlInNewTab(url, true)}
            />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <InsightsWidget
              locale={locale}
              streak={state.streak}
              weeklyStats={state.weeklyStats}
            />
            <ScheduleWidget
              locale={locale}
              activeSpace={activeSpace}
              deadlines={state.deadlines}
              schedule={state.schedule}
              onAddDeadline={handleAddDeadline}
              onToggleDeadline={handleToggleDeadline}
              onDeleteDeadline={handleDeleteDeadline}
              onAddSchedule={handleAddSchedule}
              onToggleSchedule={handleToggleSchedule}
              onDeleteSchedule={handleDeleteSchedule}
            />
          </aside>
        </div>
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        locale={locale}
        state={state}
        openTabs={openTabs}
        onSelectSpace={handleSelectSpace}
        onOpenUrl={(url) => void openUrlInNewTab(url, true)}
        onFocusTab={(id) => void focusOpenTab(id)}
      />

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.settings}
        customSpaces={state.customSpaces}
        focusBlocker={state.focusBlocker}
        onUpdateSettings={handleUpdateSettings}
        onAddCustomSpace={handleAddCustomSpace}
        onDeleteCustomSpace={handleDeleteCustomSpace}
        onUpdateFocusBlocker={handleUpdateFocusBlocker}
        onLoadSampleData={handleLoadSampleData}
        onExportBackup={handleExportBackup}
        onImportBackup={(file) => void handleImportBackup(file)}
        onResetAllData={handleResetAllData}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
