import { normalizeLoadedState } from './storage';
import type { AppState } from './types';

export interface BackupEnvelope {
  app: 'XYContext';
  exportedAt: string;
  version: number;
  data: AppState;
}

export function serializeBackup(state: AppState): string {
  const envelope: BackupEnvelope = {
    app: 'XYContext',
    exportedAt: new Date().toISOString(),
    version: state.version,
    data: state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseAndValidateBackup(rawJson: string): AppState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupEnvelope> & Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;

    // Support both enveloped backups and raw state objects
    const candidate =
      parsed.app === 'XYContext' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed;

    if (!('sessions' in candidate) && !('notes' in candidate) && !('settings' in candidate)) {
      return null;
    }

    return normalizeLoadedState(candidate);
  } catch {
    return null;
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
