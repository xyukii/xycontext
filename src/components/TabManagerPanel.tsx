import { useState, useRef } from 'react';
import {
  Archive,
  Lock,
  Unlock,
  Trash2,
  Plus,
  Layers,
  Sparkles,
  X,
  Pencil,
  Check,
  Copy,
  GripVertical,
  Clock,
} from 'lucide-react';
import { SPACES } from '../core/defaults';
import { t } from '../core/i18n';
import { countDuplicateTabs, getDomainLabel } from '../core/tabs';
import { FaviconImg } from './FaviconImg';
import type { CustomSpace, Locale, SpaceId, TabSession } from '../core/types';

interface TabManagerPanelProps {
  locale: Locale;
  activeSpace: SpaceId;
  customSpaces: CustomSpace[];
  isUnified?: boolean;
  sessions: TabSession[];
  onSaveAndCollapse: (customTitle: string) => void;
  onAddManualTab: (url: string, title: string, sessionTitle?: string) => void;
  onRestoreTab: (url: string) => void;
  onRestoreSession: (session: TabSession) => void;
  onRenameSession: (sessionId: string, newTitle: string) => void;
  onMoveSessionSpace: (sessionId: string, targetSpace: SpaceId) => void;
  onMoveTabBetweenSessions: (sourceSessionId: string, tabId: string, targetSessionId: string) => void;
  onCopySessionMarkdown: (session: TabSession) => void;
  onToggleLock: (sessionId: string) => void;
  onDedupeSession: (sessionId: string) => void;
  onRemoveTabFromSession: (sessionId: string, tabId: string) => void;
  onDeleteSession: (sessionId: string) => void;
}

function getStaleDays(isoDate: string): number {
  const ms = Date.parse(isoDate);
  if (!Number.isFinite(ms)) return 0;
  return Math.floor((Date.now() - ms) / (24 * 60 * 60 * 1000));
}

export function TabManagerPanel({
  locale,
  activeSpace,
  customSpaces,
  isUnified = false,
  sessions,
  onSaveAndCollapse,
  onAddManualTab,
  onRestoreTab,
  onRestoreSession,
  onRenameSession,
  onMoveSessionSpace,
  onMoveTabBetweenSessions,
  onCopySessionMarkdown,
  onToggleLock,
  onDedupeSession,
  onRemoveTabFromSession,
  onDeleteSession,
}: TabManagerPanelProps) {
  const [sessionTitle, setSessionTitle] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [dragOverSessionId, setDragOverSessionId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);

  const spaceSessions = (
    isUnified ? sessions : sessions.filter((s) => s.spaceId === activeSpace)
  ).sort((a, b) => Number(b.locked) - Number(a.locked) || b.updatedAt.localeCompare(a.updatedAt));

  function handleSaveClick() {
    onSaveAndCollapse(sessionTitle);
    setSessionTitle('');
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const raw = manualUrl.trim();
    if (!raw) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    onAddManualTab(normalized, manualTitle.trim(), sessionTitle.trim() || undefined);
    setManualUrl('');
    setManualTitle('');
    setShowManualForm(false);
  }

  function startRename(session: TabSession) {
    setEditingId(session.id);
    setEditingTitle(session.title);
  }

  function commitRename(sessionId: string) {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameSession(sessionId, trimmed);
    }
    setEditingId(null);
    setEditingTitle('');
  }

  function requestDelete(sessionId: string) {
    setPendingDeleteId(sessionId);
    confirmDialogRef.current?.showModal();
  }

  function handleDialogClose() {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (dialog.returnValue === 'delete' && pendingDeleteId) {
      onDeleteSession(pendingDeleteId);
    }
    dialog.returnValue = '';
    setPendingDeleteId(null);
  }

  function handleDragStart(e: React.DragEvent, sourceSessionId: string, tabId: string) {
    e.dataTransfer.setData('application/json', JSON.stringify({ sourceSessionId, tabId }));
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDrop(e: React.DragEvent, targetSessionId: string) {
    e.preventDefault();
    setDragOverSessionId(null);
    try {
      const payload = JSON.parse(e.dataTransfer.getData('application/json')) as {
        sourceSessionId?: string;
        tabId?: string;
      };
      if (payload.sourceSessionId && payload.tabId && payload.sourceSessionId !== targetSessionId) {
        onMoveTabBetweenSessions(payload.sourceSessionId, payload.tabId, targetSessionId);
      }
    } catch {
      // Ignore invalid drop payload
    }
  }

  return (
    <section className="surface-card rounded-2xl p-5" aria-labelledby="tab-manager-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 accent-text" aria-hidden="true" />
          <h2 id="tab-manager-heading" className="text-sm font-semibold text-primary-token">
            {t(locale, 'tabManagerTitle')}
          </h2>
          <span className="rounded-full surface-muted px-2 py-0.5 text-[11px] font-medium text-secondary-token">
            {spaceSessions.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowManualForm((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-subtle-token px-2.5 py-1 text-xs font-medium text-secondary-token hover-surface"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {t(locale, 'addCurrentTab')}
        </button>
      </div>

      {/* Save & Collapse bar */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={sessionTitle}
          onChange={(e) => setSessionTitle(e.target.value)}
          placeholder={t(locale, 'saveOnlyPlaceholder')}
          className="flex-1 rounded-lg border border-subtle-token surface-muted px-3 py-2 text-xs text-primary-token placeholder:text-muted-token"
        />
        <button
          type="button"
          onClick={handleSaveClick}
          className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold accent-solid hover:opacity-90"
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          {t(locale, 'saveCollapseBtn')}
        </button>
      </div>

      {/* Manual link entry */}
      {showManualForm && (
        <form
          onSubmit={handleManualSubmit}
          className="mt-3 flex flex-col gap-2 rounded-xl border border-subtle-token surface-muted p-3 sm:flex-row"
        >
          <input
            type="text"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder={t(locale, 'addTabUrlPlaceholder')}
            className="flex-1 rounded-lg border border-subtle-token surface-card px-2.5 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
            required
          />
          <input
            type="text"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder={t(locale, 'addTabTitlePlaceholder')}
            className="sm:w-44 rounded-lg border border-subtle-token surface-card px-2.5 py-1.5 text-xs text-primary-token placeholder:text-muted-token"
          />
          <button
            type="submit"
            className="rounded-lg border border-strong-token surface-card px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
          >
            {t(locale, 'addBtn')}
          </button>
        </form>
      )}

      {/* Sessions list */}
      <div className="mt-4 space-y-3">
        {spaceSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-subtle-token px-4 py-8 text-center">
            <Archive className="mx-auto h-6 w-6 text-muted-token" aria-hidden="true" />
            <p className="mt-2 text-xs font-medium text-primary-token">
              {t(locale, 'emptySessionsTitle')}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-muted-token">
              {t(locale, 'emptySessionsDesc')}
            </p>
          </div>
        ) : (
          spaceSessions.map((session) => {
            const dupCount = countDuplicateTabs(session.tabs);
            const staleDays = getStaleDays(session.updatedAt);
            const isEditing = editingId === session.id;
            const isDragOver = dragOverSessionId === session.id;
            return (
              <article
                key={session.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverSessionId(session.id);
                }}
                onDragLeave={() => setDragOverSessionId((id) => (id === session.id ? null : id))}
                onDrop={(e) => handleDrop(e, session.id)}
                className={`card-interactive rounded-xl border p-3.5 ${
                  isDragOver
                    ? 'border-[var(--space-accent)] bg-[var(--space-accent-soft)]'
                    : 'border-subtle-token bg-[var(--bg-canvas)]/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(session.id);
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEditingId(null);
                              setEditingTitle('');
                            }
                          }}
                          aria-label={t(locale, 'renameSession')}
                          className="rounded-md border border-strong-token surface-card px-2 py-0.5 text-xs font-semibold text-primary-token"
                        />
                        <button
                          type="submit"
                          aria-label={t(locale, 'saveName')}
                          title={t(locale, 'saveName')}
                          className="rounded-md p-1 accent-text hover-surface"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startRename(session)}
                        title={t(locale, 'renameSession')}
                        className="group/title inline-flex items-center gap-1 text-left"
                      >
                        <h3 className="text-xs font-semibold text-primary-token group-hover/title:underline">
                          {session.title}
                        </h3>
                        <Pencil className="h-3 w-3 text-muted-token opacity-0 group-hover/title:opacity-100" />
                      </button>
                    )}

                    <span className="rounded-full surface-muted px-2 py-0.5 text-[11px] text-secondary-token">
                      {t(locale, 'tabsCount', { n: session.tabs.length })}
                    </span>
                    {session.locked && (
                      <span className="inline-flex items-center gap-1 rounded-full border accent-bg-soft px-2 py-0.5 text-[11px] font-medium">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {t(locale, 'lockedBadge')}
                      </span>
                    )}
                    {!session.locked && staleDays >= 30 && (
                      <span className="inline-flex items-center gap-1 rounded-full surface-muted px-2 py-0.5 text-[10px] font-medium text-muted-token">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {t(locale, 'staleBadge', { n: staleDays })}
                      </span>
                    )}
                    {dupCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onDedupeSession(session.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                        title={t(locale, 'dedupeAction')}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {t(locale, 'duplicateBadge', { n: dupCount })}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <select
                      aria-label={t(locale, 'moveToSpace')}
                      title={t(locale, 'moveToSpace')}
                      value={session.spaceId}
                      onChange={(e) => onMoveSessionSpace(session.id, e.target.value as SpaceId)}
                      className="rounded-md border border-subtle-token surface-muted px-1.5 py-1 text-[10px] text-secondary-token"
                    >
                      {SPACES.map((sp) => (
                        <option key={sp.id} value={sp.id}>
                          {t(locale, sp.labelKey)}
                        </option>
                      ))}
                      {customSpaces.map((cs) => (
                        <option key={cs.id} value={cs.id}>
                          {cs.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onRestoreSession(session)}
                      className="rounded-md border border-subtle-token surface-card px-2 py-1 text-[11px] font-medium text-primary-token hover-surface"
                    >
                      {t(locale, 'restoreAll')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopySessionMarkdown(session)}
                      aria-label={t(locale, 'copyMarkdown')}
                      title={t(locale, 'copyMarkdown')}
                      className="rounded-md p-1.5 text-secondary-token hover-surface"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLock(session.id)}
                      aria-label={session.locked ? t(locale, 'unlockSession') : t(locale, 'lockSession')}
                      title={session.locked ? t(locale, 'unlockSession') : t(locale, 'lockSession')}
                      className="rounded-md p-1.5 text-secondary-token hover-surface"
                    >
                      {session.locked ? (
                        <Unlock className="h-3.5 w-3.5 accent-text" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDelete(session.id)}
                      disabled={session.locked}
                      aria-label={t(locale, 'deleteSession')}
                      title={session.locked ? t(locale, 'sessionLockedWarn') : t(locale, 'deleteSession')}
                      className="rounded-md p-1.5 text-secondary-token hover-surface disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <ul className="mt-2.5 divide-y divide-[var(--border-subtle)]">
                  {session.tabs.map((tab) => (
                    <li
                      key={tab.id}
                      draggable={!session.locked}
                      onDragStart={(e) => handleDragStart(e, session.id, tab.id)}
                      className="group flex items-center justify-between gap-2 py-1.5 text-xs"
                    >
                      {!session.locked && (
                        <GripVertical
                          className="h-3 w-3 shrink-0 cursor-grab text-muted-token opacity-0 group-hover:opacity-60"
                          aria-hidden="true"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => onRestoreTab(tab.url)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left hover:opacity-80"
                        title={tab.url}
                      >
                        <FaviconImg src={tab.favIconUrl} size={14} />
                        <span className="truncate font-medium text-primary-token">{tab.title}</span>
                        <span className="hidden truncate text-[11px] text-muted-token sm:inline">
                          {getDomainLabel(tab.url)}
                        </span>
                      </button>
                      {!session.locked && (
                        <button
                          type="button"
                          onClick={() => onRemoveTabFromSession(session.id, tab.id)}
                          aria-label={t(locale, 'removeTab')}
                          className="rounded p-1 text-muted-token opacity-0 group-hover:opacity-100 focus:opacity-100 hover-surface"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })
        )}
      </div>

      {/* Native confirmation dialog */}
      <dialog
        ref={confirmDialogRef}
        aria-labelledby="confirm-del-session-title"
        onClose={handleDialogClose}
        className="max-w-sm"
      >
        <div className="p-5">
          <h1 id="confirm-del-session-title" className="text-sm font-semibold text-primary-token">
            {t(locale, 'confirmDeleteSession')}
          </h1>
          <form method="dialog" className="mt-4 flex justify-end gap-2">
            <button
              value="cancel"
              autoFocus
              className="rounded-lg border border-subtle-token surface-muted px-3 py-1.5 text-xs font-medium text-primary-token hover-surface"
            >
              {t(locale, 'cancel')}
            </button>
            <button
              value="delete"
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              {t(locale, 'confirm')}
            </button>
          </form>
        </div>
      </dialog>
    </section>
  );
}
