import { createId } from './defaults';
import type { BookmarkPreview, OpenTabPreview, SavedTabItem, SpaceId, TabSession } from './types';

const INTERNAL_PROTOCOLS = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'devtools://'];

export function isSaveableUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !INTERNAL_PROTOCOLS.some((prefix) => trimmed.startsWith(prefix));
}

export function normalizeUrlForDedup(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = '';
    // Strip common tracking query params so duplicates collapse accurately
    const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];
    for (const p of trackingParams) {
      parsed.searchParams.delete(p);
    }
    parsed.searchParams.sort();
    let normalized = parsed.toString();
    if (normalized.endsWith('/') && parsed.pathname === '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized.toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

export function getDomainLabel(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

export function formatSessionAsMarkdown(session: TabSession): string {
  const lines = [`## ${session.title}`, ''];
  for (const tab of session.tabs) {
    const safeTitle = tab.title.replace(/[\[\]]/g, '').trim() || getDomainLabel(tab.url);
    lines.push(`- [${safeTitle}](${tab.url})`);
  }
  return lines.join('\n');
}

export function countDuplicateTabs(tabs: SavedTabItem[]): number {
  const seen = new Set<string>();
  let duplicates = 0;
  for (const tab of tabs) {
    const key = normalizeUrlForDedup(tab.url);
    if (seen.has(key)) duplicates++;
    else seen.add(key);
  }
  return duplicates;
}

export function dedupeTabItems(tabs: SavedTabItem[]): { unique: SavedTabItem[]; removed: number } {
  const seen = new Set<string>();
  const unique: SavedTabItem[] = [];
  let removed = 0;
  for (const tab of tabs) {
    const key = normalizeUrlForDedup(tab.url);
    if (seen.has(key)) {
      removed++;
    } else {
      seen.add(key);
      unique.push(tab);
    }
  }
  return { unique, removed };
}

export function buildTabSession(
  spaceId: SpaceId,
  rawTabs: Array<{ title?: string; url?: string; favIconUrl?: string }>,
  customTitle?: string,
): { session: TabSession | null; duplicatesRemoved: number } {
  const now = new Date().toISOString();
  const mapped: SavedTabItem[] = rawTabs
    .filter((t) => isSaveableUrl(t.url))
    .map((t) => ({
      id: createId('tab'),
      title: (t.title ?? '').trim() || getDomainLabel(t.url!),
      url: t.url!.trim(),
      favIconUrl: t.favIconUrl,
      savedAt: now,
    }));

  if (mapped.length === 0) {
    return { session: null, duplicatesRemoved: 0 };
  }

  const { unique, removed } = dedupeTabItems(mapped);
  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    session: {
      id: createId('sess'),
      spaceId,
      title: customTitle?.trim() || `${dateLabel}`,
      tabs: unique,
      locked: false,
      createdAt: now,
      updatedAt: now,
    },
    duplicatesRemoved: removed,
  };
}

export function hasChromeTabsApi(): boolean {
  return typeof chrome !== 'undefined' && typeof chrome.tabs !== 'undefined';
}

export async function queryOpenTabsInCurrentWindow(): Promise<OpenTabPreview[]> {
  if (!hasChromeTabsApi()) return [];
  const tabs = await chrome.tabs.query({ currentWindow: true });
  return tabs
    .filter((t): t is chrome.tabs.Tab & { id: number; url: string } => typeof t.id === 'number' && !!t.url)
    .map((t) => ({
      id: t.id,
      title: t.title ?? getDomainLabel(t.url),
      url: t.url,
      favIconUrl: t.favIconUrl,
      pinned: t.pinned,
      active: t.active,
    }));
}

export async function saveAndCollapseCurrentWindow(
  spaceId: SpaceId,
  customTitle?: string,
  ensureDashboardTab = true,
): Promise<{ session: TabSession | null; duplicatesRemoved: number; closedCount: number }> {
  if (!hasChromeTabsApi()) {
    return { session: null, duplicatesRemoved: 0, closedCount: 0 };
  }
  const allTabs = await chrome.tabs.query({ currentWindow: true });
  const dashboardUrl =
    typeof chrome.runtime?.getURL === 'function' ? chrome.runtime.getURL('newtab.html') : '';

  const eligible = allTabs.filter((t) => !t.pinned && isSaveableUrl(t.url));
  const { session, duplicatesRemoved } = buildTabSession(spaceId, eligible, customTitle);
  if (!session) {
    return { session: null, duplicatesRemoved: 0, closedCount: 0 };
  }

  // Ensure a Dashboard tab stays open before collapsing other tabs
  if (ensureDashboardTab) {
    const existingDashboard = allTabs.find(
      (t) => dashboardUrl && (t.url?.startsWith(dashboardUrl) || t.url === 'chrome://newtab/'),
    );
    if (!existingDashboard) {
      await chrome.tabs.create({ url: dashboardUrl || 'chrome://newtab/', active: true });
    } else if (typeof existingDashboard.id === 'number') {
      await chrome.tabs.update(existingDashboard.id, { active: true });
    }
  }

  const tabIdsToClose = eligible
    .map((t) => t.id)
    .filter((id): id is number => typeof id === 'number');

  if (tabIdsToClose.length > 0) {
    await chrome.tabs.remove(tabIdsToClose);
  }

  return {
    session,
    duplicatesRemoved,
    closedCount: tabIdsToClose.length,
  };
}

export async function openUrlInNewTab(url: string, active = true): Promise<void> {
  if (hasChromeTabsApi()) {
    await chrome.tabs.create({ url, active });
    return;
  }
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export async function focusOpenTab(tabId: number): Promise<void> {
  if (hasChromeTabsApi()) {
    await chrome.tabs.update(tabId, { active: true });
  }
}

export async function searchBrowserBookmarks(query: string): Promise<BookmarkPreview[]> {
  if (
    typeof chrome === 'undefined' ||
    typeof chrome.bookmarks === 'undefined' ||
    !query.trim()
  ) {
    return [];
  }
  try {
    const results = await chrome.bookmarks.search(query.trim());
    return results
      .filter((b): b is chrome.bookmarks.BookmarkTreeNode & { url: string } => !!b.url)
      .slice(0, 12)
      .map((b) => ({
        id: b.id,
        title: b.title || getDomainLabel(b.url),
        url: b.url,
      }));
  } catch {
    return [];
  }
}
