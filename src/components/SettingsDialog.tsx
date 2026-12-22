import { useEffect, useRef, useState } from 'react';
import { Download, Upload, Trash2, X, Sparkles, Plus, Shield } from 'lucide-react';
import { SPACE_ACCENT_OPTIONS } from '../core/defaults';
import { normalizeBlockedDomain } from '../core/blocker';
import { t } from '../core/i18n';
import type {
  CustomSpace,
  FocusBlockerState,
  Locale,
  SettingsState,
  SpaceAccent,
  ThemePreference,
  WorkspaceMode,
} from '../core/types';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: SettingsState;
  customSpaces: CustomSpace[];
  focusBlocker: FocusBlockerState;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  onAddCustomSpace: (label: string, description: string, color: SpaceAccent) => void;
  onDeleteCustomSpace: (id: string) => void;
  onUpdateFocusBlocker: (patch: Partial<FocusBlockerState>) => void;
  onLoadSampleData: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetAllData: () => void;
}

export function SettingsDialog({
  open,
  onClose,
  settings,
  customSpaces,
  focusBlocker,
  onUpdateSettings,
  onAddCustomSpace,
  onDeleteCustomSpace,
  onUpdateFocusBlocker,
  onLoadSampleData,
  onExportBackup,
  onImportBackup,
  onResetAllData,
}: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resetConfirmRef = useRef<HTMLDialogElement>(null);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');
  const [newSpaceColor, setNewSpaceColor] = useState<SpaceAccent>('rose');
  const [newDomain, setNewDomain] = useState('');
  const locale = settings.locale;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
      e.target.value = '';
    }
  }

  function handleResetConfirmClose() {
    const dialog = resetConfirmRef.current;
    if (!dialog) return;
    if (dialog.returnValue === 'reset') {
      onResetAllData();
      onClose();
    }
    dialog.returnValue = '';
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="settings-title"
        onClose={onClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) onClose();
        }}
        className="max-w-lg"
      >
        <div className="flex items-center justify-between border-b border-subtle-token px-5 py-4">
          <h1 id="settings-title" className="text-sm font-semibold text-primary-token">
            {t(locale, 'settingsTitle')}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(locale, 'close')}
            className="rounded-md p-1 text-secondary-token hover-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[76vh] space-y-5 overflow-y-auto p-5 text-xs">
          {/* Language */}
          <div>
            <p className="font-medium text-primary-token">{t(locale, 'languageLabel')}</p>
            <div className="mt-2 flex gap-2">
              {(
                [
                  ['id', 'Bahasa Indonesia'],
                  ['en', 'English'],
                ] as Array<[Locale, string]>
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onUpdateSettings({ locale: code })}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                    settings.locale === code
                      ? 'accent-bg-soft'
                      : 'border-subtle-token surface-muted text-secondary-token hover-surface'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Theme (3-state: System, Light, Dark) */}
          <div>
            <p className="font-medium text-primary-token">{t(locale, 'themeLabel')}</p>
            <div className="mt-2 flex gap-2">
              {(
                [
                  ['system', 'themeSystem'],
                  ['light', 'themeLight'],
                  ['dark', 'themeDark'],
                ] as Array<[ThemePreference, 'themeSystem' | 'themeLight' | 'themeDark']>
              ).map(([value, key]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: value })}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                    settings.theme === value
                      ? 'accent-bg-soft'
                      : 'border-subtle-token surface-muted text-secondary-token hover-surface'
                  }`}
                >
                  {t(locale, key)}
                </button>
              ))}
            </div>
          </div>

          {/* Workspace Mode (Split vs Unified) */}
          <div>
            <p className="font-medium text-primary-token">{t(locale, 'workspaceModeLabel')}</p>
            <div className="mt-2 flex gap-2">
              {(
                [
                  ['split', 'workspaceModeSplit'],
                  ['unified', 'workspaceModeUnified'],
                ] as Array<[WorkspaceMode, 'workspaceModeSplit' | 'workspaceModeUnified']>
              ).map(([mode, key]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ workspaceMode: mode })}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                    settings.workspaceMode === mode
                      ? 'accent-bg-soft'
                      : 'border-subtle-token surface-muted text-secondary-token hover-surface'
                  }`}
                >
                  {t(locale, key)}
                </button>
              ))}
            </div>
          </div>

          {/* Pomodoro Durations */}
          <div>
            <p className="font-medium text-primary-token">{t(locale, 'pomodoroDurations')}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-muted-token">{t(locale, 'phaseFocus')}</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={settings.pomodoroFocusMinutes}
                  onChange={(e) =>
                    onUpdateSettings({ pomodoroFocusMinutes: Math.max(1, Number(e.target.value) || 25) })
                  }
                  className="w-full rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-muted-token">{t(locale, 'phaseShortBreak')}</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.pomodoroShortBreakMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      pomodoroShortBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                    })
                  }
                  className="w-full rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-muted-token">{t(locale, 'phaseLongBreak')}</span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={settings.pomodoroLongBreakMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      pomodoroLongBreakMinutes: Math.max(1, Number(e.target.value) || 15),
                    })
                  }
                  className="w-full rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token"
                />
              </label>
            </div>
          </div>

          {/* Custom Spaces */}
          <div className="border-t border-subtle-token pt-4">
            <p className="font-medium text-primary-token">{t(locale, 'customSpacesTitle')}</p>
            <p className="mt-0.5 text-[11px] text-muted-token">{t(locale, 'customSpacesDesc')}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSpaceName.trim()) return;
                onAddCustomSpace(newSpaceName.trim(), newSpaceDesc.trim(), newSpaceColor);
                setNewSpaceName('');
                setNewSpaceDesc('');
              }}
              className="mt-2.5 space-y-2"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  placeholder={t(locale, 'customSpaceNamePlaceholder')}
                  className="flex-1 rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token placeholder:text-muted-token"
                />
                <select
                  aria-label="Space color"
                  value={newSpaceColor}
                  onChange={(e) => setNewSpaceColor(e.target.value as SpaceAccent)}
                  className="rounded-lg border border-subtle-token surface-muted px-2 py-1.5 text-primary-token"
                >
                  {SPACE_ACCENT_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSpaceDesc}
                  onChange={(e) => setNewSpaceDesc(e.target.value)}
                  placeholder={t(locale, 'customSpaceDescPlaceholder')}
                  className="flex-1 rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token placeholder:text-muted-token"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg border border-strong-token surface-card px-3 py-1.5 font-medium text-primary-token hover-surface"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(locale, 'addBtn')}
                </button>
              </div>
            </form>

            {customSpaces.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {customSpaces.map((cs) => (
                  <li
                    key={cs.id}
                    data-accent={cs.color}
                    className="flex items-center justify-between gap-2 rounded-lg border border-subtle-token bg-[var(--bg-canvas)]/50 px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full accent-solid" />
                      <span className="truncate font-medium text-primary-token">{cs.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomSpace(cs.id)}
                      aria-label={`Delete space ${cs.label}`}
                      className="rounded p-1 text-muted-token hover-surface"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Focus Site Blocker */}
          <div className="border-t border-subtle-token pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                <p className="font-medium text-primary-token">{t(locale, 'focusBlockerTitle')}</p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-secondary-token">
                <input
                  type="checkbox"
                  checked={focusBlocker.enabled}
                  onChange={(e) => onUpdateFocusBlocker({ enabled: e.target.checked })}
                  className="h-3.5 w-3.5 rounded accent-[var(--space-accent)]"
                />
                {t(locale, 'focusBlockerEnabled')}
              </label>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-token">{t(locale, 'focusBlockerDesc')}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = normalizeBlockedDomain(newDomain);
                if (!clean || focusBlocker.domains.includes(clean)) return;
                onUpdateFocusBlocker({ domains: [...focusBlocker.domains, clean] });
                setNewDomain('');
              }}
              className="mt-2.5 flex gap-2"
            >
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder={t(locale, 'focusBlockerPlaceholder')}
                className="flex-1 rounded-lg border border-subtle-token surface-muted px-2.5 py-1.5 text-primary-token placeholder:text-muted-token"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-strong-token surface-card px-3 py-1.5 font-medium text-primary-token hover-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t(locale, 'addBtn')}
              </button>
            </form>
            {focusBlocker.domains.length === 0 ? (
              <p className="mt-2 text-[11px] text-muted-token">{t(locale, 'focusBlockerEmpty')}</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {focusBlocker.domains.map((domain) => (
                  <span
                    key={domain}
                    className="inline-flex items-center gap-1 rounded-full border border-subtle-token surface-muted px-2.5 py-0.5 text-[11px] text-primary-token"
                  >
                    {domain}
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateFocusBlocker({
                          domains: focusBlocker.domains.filter((d) => d !== domain),
                        })
                      }
                      aria-label={`Remove ${domain}`}
                      className="rounded-full p-0.5 text-muted-token hover-surface"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Backup & Restore */}
          <div className="border-t border-subtle-token pt-4">
            <p className="font-medium text-primary-token">{t(locale, 'backupTitle')}</p>
            <p className="mt-0.5 text-[11px] text-muted-token">{t(locale, 'backupDesc')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-strong-token surface-card px-3 py-1.5 font-medium text-primary-token hover-surface"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {t(locale, 'exportJson')}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-strong-token surface-card px-3 py-1.5 font-medium text-primary-token hover-surface"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {t(locale, 'importJson')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Demo / Sample Data for Onboarding & Screenshots */}
          <div className="border-t border-subtle-token pt-4">
            <p className="font-medium text-primary-token">{t(locale, 'loadSampleData')}</p>
            <p className="mt-0.5 text-[11px] text-muted-token">{t(locale, 'settingsSampleDesc')}</p>
            <button
              type="button"
              onClick={() => {
                onLoadSampleData();
                onClose();
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border accent-bg-soft px-3 py-1.5 font-medium hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t(locale, 'loadSampleData')}
            </button>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-subtle-token pt-4">
            <p className="font-medium text-rose-600 dark:text-rose-400">{t(locale, 'dangerZone')}</p>
            <button
              type="button"
              onClick={() => resetConfirmRef.current?.showModal()}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t(locale, 'resetAllData')}
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={resetConfirmRef}
        aria-labelledby="reset-confirm-title"
        onClose={handleResetConfirmClose}
        className="max-w-sm"
      >
        <div className="p-5">
          <h1 id="reset-confirm-title" className="text-sm font-semibold text-primary-token">
            {t(locale, 'resetAllData')}
          </h1>
          <p className="mt-2 text-xs text-secondary-token">{t(locale, 'resetConfirmText')}</p>
          <form method="dialog" className="mt-4 flex justify-end gap-2">
            <button
              value="cancel"
              autoFocus
              className="rounded-lg border border-subtle-token surface-muted px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
            >
              {t(locale, 'cancel')}
            </button>
            <button
              value="reset"
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              {t(locale, 'confirm')}
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
