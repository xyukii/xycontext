import { useEffect, useState } from 'react';
import { ShieldAlert, ArrowLeft, X } from 'lucide-react';
import { applyThemePreference, loadAppState } from '../core/storage';
import { computeRemainingSeconds, formatTimer } from '../core/pomodoro';
import { t } from '../core/i18n';
import type { AppState } from '../core/types';

export function FocusBlockApp() {
  const [state, setState] = useState<AppState | null>(null);
  const [remaining, setRemaining] = useState(0);

  const site =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('site') || 'this site'
      : 'this site';

  useEffect(() => {
    let active = true;
    (async () => {
      const loaded = await loadAppState();
      if (!active) return;
      setState(loaded);
      applyThemePreference(loaded.settings.theme);
      setRemaining(computeRemainingSeconds(loaded.pomodoro));
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state || state.pomodoro.status !== 'running') return;
    const id = setInterval(() => {
      setRemaining(computeRemainingSeconds(state.pomodoro));
    }, 1000);
    return () => clearInterval(id);
  }, [state]);

  const locale = state?.settings.locale ?? 'id';

  function handleBackToDashboard() {
    const url =
      typeof chrome !== 'undefined' && chrome.runtime?.getURL
        ? chrome.runtime.getURL('newtab.html')
        : 'newtab.html';
    window.location.assign(url);
  }

  function handleCloseTab() {
    if (typeof window !== 'undefined') window.close();
  }

  return (
    <main
      data-space={state?.activeSpace ?? 'kuliah'}
      className="flex min-h-screen items-center justify-center p-6"
    >
      <div className="animate-rise surface-card max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border accent-bg-soft">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-primary-token">
          {t(locale, 'focusBlockPageTitle')}
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-secondary-token">
          {t(locale, 'focusBlockPageDesc', { site })}
        </p>

        {state?.pomodoro.status === 'running' && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-subtle-token surface-muted px-4 py-2 font-mono text-2xl font-semibold text-primary-token tabular-nums">
            <span className="animate-pulse-dot h-2 w-2 rounded-full accent-solid" />
            {formatTimer(remaining)}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold accent-solid hover:opacity-90"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t(locale, 'focusBlockBackBtn')}
          </button>
          <button
            type="button"
            onClick={handleCloseTab}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-strong-token surface-card px-4 py-2 text-xs font-medium text-secondary-token hover-surface"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {t(locale, 'focusBlockAllowBtn')}
          </button>
        </div>
      </div>
    </main>
  );
}
