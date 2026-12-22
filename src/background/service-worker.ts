import { APP_STATE_KEY, createDefaultState, createId } from '../core/defaults';
import { completePomodoroPhase } from '../core/pomodoro';
import { normalizeLoadedState } from '../core/storage';
import { getDomainLabel, isSaveableUrl, saveAndCollapseCurrentWindow } from '../core/tabs';
import { isUrlBlocked } from '../core/blocker';
import type { SpaceId } from '../core/types';

const POMODORO_ALARM = 'xycontext_pomodoro_end';

const MENU_ROOT = 'xycontext_root';
const MENU_SAVE_LEARNING = 'xycontext_save_learning';
const MENU_SAVE_SPACES: Array<{ id: string; spaceId: SpaceId; label: string }> = [
  { id: 'xycontext_save_kuliah', spaceId: 'kuliah', label: 'Simpan ke Tab Session: Kuliah' },
  { id: 'xycontext_save_kerja', spaceId: 'kerja', label: 'Simpan ke Tab Session: Kerja' },
  { id: 'xycontext_save_belajar', spaceId: 'belajar', label: 'Simpan ke Tab Session: Belajar' },
  { id: 'xycontext_save_umum', spaceId: 'umum', label: 'Simpan ke Tab Session: Umum' },
];

function setupContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT,
      title: 'Simpan ke XYContext',
      contexts: ['page', 'link'],
    });
    chrome.contextMenus.create({
      id: MENU_SAVE_LEARNING,
      parentId: MENU_ROOT,
      title: 'Tambah ke Learning Queue',
      contexts: ['page', 'link'],
    });
    chrome.contextMenus.create({
      id: 'xycontext_sep',
      parentId: MENU_ROOT,
      type: 'separator',
      contexts: ['page', 'link'],
    });
    for (const item of MENU_SAVE_SPACES) {
      chrome.contextMenus.create({
        id: item.id,
        parentId: MENU_ROOT,
        title: item.label,
        contexts: ['page', 'link'],
      });
    }
  });
}

async function flashBadge(text: string, color = '#4f46e5') {
  try {
    await chrome.action.setBadgeText({ text });
    await chrome.action.setBadgeBackgroundColor({ color });
    chrome.alarms.create('xycontext_clear_badge', { when: Date.now() + 2000 });
  } catch {
    // Ignore badge errors
  }
}

async function showConfirmation(title: string, message: string) {
  try {
    await chrome.notifications.create(`xyctx_${Date.now()}`, {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
      title,
      message,
    });
  } catch {
    // Ignore notification errors
  }
}

// Top-level listeners required by Manifest V3 ephemeral service workers
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    const existing = await chrome.storage.local.get(APP_STATE_KEY);
    if (!existing[APP_STATE_KEY]) {
      await chrome.storage.local.set({ [APP_STATE_KEY]: createDefaultState() });
    }
  }
  setupContextMenus();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const targetUrl = info.linkUrl || info.pageUrl || tab?.url;
  if (!isSaveableUrl(targetUrl)) {
    await showConfirmation('XYContext', 'Halaman ini tidak dapat disimpan.');
    return;
  }
  const title = (tab?.title && !info.linkUrl ? tab.title : getDomainLabel(targetUrl)).trim();
  const favIconUrl = !info.linkUrl ? tab?.favIconUrl : undefined;

  const raw = await chrome.storage.local.get(APP_STATE_KEY);
  const state = normalizeLoadedState(raw[APP_STATE_KEY]);
  const isId = state.settings.locale === 'id';

  if (info.menuItemId === MENU_SAVE_LEARNING) {
    const next = {
      ...state,
      learningQueue: [
        {
          id: createId('learn'),
          spaceId: state.activeSpace,
          title,
          url: targetUrl,
          status: 'todo' as const,
          createdAt: new Date().toISOString(),
        },
        ...state.learningQueue,
      ],
    };
    await chrome.storage.local.set({ [APP_STATE_KEY]: next });
    await flashBadge('OK', '#059669');
    await showConfirmation(
      'XYContext',
      isId
        ? `"${title}" ditambahkan ke Learning Queue.`
        : `"${title}" added to Learning Queue.`,
    );
    return;
  }

  const matchedSpace = MENU_SAVE_SPACES.find((m) => m.id === info.menuItemId);
  if (matchedSpace) {
    const now = new Date().toISOString();
    const newTab = { id: createId('tab'), title, url: targetUrl, favIconUrl, savedAt: now };
    const existing = state.sessions.find((s) => s.spaceId === matchedSpace.spaceId && !s.locked);

    const sessions = existing
      ? state.sessions.map((s) =>
          s.id === existing.id
            ? { ...s, tabs: [newTab, ...s.tabs], updatedAt: now }
            : s,
        )
      : [
          {
            id: createId('sess'),
            spaceId: matchedSpace.spaceId,
            title: new Date().toLocaleDateString(isId ? 'id-ID' : 'en-US', {
              day: 'numeric',
              month: 'short',
            }),
            tabs: [newTab],
            locked: false,
            createdAt: now,
            updatedAt: now,
          },
          ...state.sessions,
        ];

    await chrome.storage.local.set({ [APP_STATE_KEY]: { ...state, sessions } });
    await flashBadge('OK', '#4f46e5');
    await showConfirmation(
      'XYContext',
      isId
        ? `"${title}" disimpan ke space ${matchedSpace.spaceId}.`
        : `"${title}" saved to ${matchedSpace.spaceId}.`,
    );
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (!changeInfo.url) return;
  try {
    const raw = await chrome.storage.local.get(APP_STATE_KEY);
    const state = normalizeLoadedState(raw[APP_STATE_KEY]);
    if (
      !state.focusBlocker.enabled ||
      state.pomodoro.status !== 'running' ||
      state.pomodoro.phase !== 'focus'
    ) {
      return;
    }
    const matchedDomain = isUrlBlocked(changeInfo.url, state.focusBlocker.domains);
    if (!matchedDomain) return;
    const blockUrl = `${chrome.runtime.getURL('focus-block.html')}?site=${encodeURIComponent(matchedDomain)}`;
    if (!changeInfo.url.startsWith(chrome.runtime.getURL('focus-block.html'))) {
      await chrome.tabs.update(tabId, { url: blockUrl });
    }
  } catch (err) {
    console.error('Focus blocker check error:', err);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'save-collapse-tabs') return;
  try {
    const raw = await chrome.storage.local.get(APP_STATE_KEY);
    const state = normalizeLoadedState(raw[APP_STATE_KEY]);
    const isId = state.settings.locale === 'id';
    const { session } = await saveAndCollapseCurrentWindow(state.activeSpace, undefined, true);
    if (!session) {
      await showConfirmation(
        'XYContext',
        isId ? 'Tidak ada tab yang dapat disimpan.' : 'No eligible tabs to save.',
      );
      return;
    }
    const next = {
      ...state,
      sessions: [session, ...state.sessions],
      weeklyStats: {
        ...state.weeklyStats,
        totalTabsSaved: state.weeklyStats.totalTabsSaved + session.tabs.length,
      },
    };
    await chrome.storage.local.set({ [APP_STATE_KEY]: next });
    await flashBadge(String(session.tabs.length), '#4f46e5');
    await showConfirmation(
      'XYContext',
      isId
        ? `${session.tabs.length} tab disimpan ke space ${state.activeSpace}.`
        : `Saved ${session.tabs.length} tab(s) to ${state.activeSpace}.`,
    );
  } catch (err) {
    console.error('Command handler error:', err);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === 'POMODORO_SCHEDULE' && typeof message.endsAt === 'number') {
        await chrome.alarms.clear(POMODORO_ALARM);
        await chrome.alarms.create(POMODORO_ALARM, { when: message.endsAt });
        await chrome.action.setBadgeText({ text: message.phase === 'focus' ? 'F' : 'B' });
        await chrome.action.setBadgeBackgroundColor({
          color: message.phase === 'focus' ? '#4f46e5' : '#059669',
        });
        sendResponse({ ok: true });
        return;
      }

      if (message?.type === 'POMODORO_CLEAR') {
        await chrome.alarms.clear(POMODORO_ALARM);
        await chrome.action.setBadgeText({ text: '' });
        sendResponse({ ok: true });
        return;
      }

      sendResponse({ ok: false });
    } catch (err) {
      console.error('Service worker message error:', err);
      sendResponse({ ok: false });
    }
  })();
  return true;
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'xycontext_clear_badge') {
    const raw = await chrome.storage.local.get(APP_STATE_KEY);
    const state = normalizeLoadedState(raw[APP_STATE_KEY]);
    if (state.pomodoro.status !== 'running') {
      await chrome.action.setBadgeText({ text: '' });
    }
    return;
  }

  if (alarm.name !== POMODORO_ALARM) return;
  try {
    const raw = await chrome.storage.local.get(APP_STATE_KEY);
    const state = normalizeLoadedState(raw[APP_STATE_KEY]);
    const finishedPhase = state.pomodoro.phase;
    const nextPomodoro = completePomodoroPhase(state.pomodoro, state.settings);

    await chrome.storage.local.set({
      [APP_STATE_KEY]: {
        ...state,
        pomodoro: nextPomodoro,
        weeklyStats:
          finishedPhase === 'focus'
            ? {
                ...state.weeklyStats,
                totalPomodorosCompleted: state.weeklyStats.totalPomodorosCompleted + 1,
              }
            : state.weeklyStats,
      },
    });
    await chrome.action.setBadgeText({ text: '' });

    const isId = state.settings.locale === 'id';
    const title = isId ? 'XYContext — Pomodoro Selesai' : 'XYContext — Pomodoro Finished';
    const body =
      finishedPhase === 'focus'
        ? isId
          ? 'Sesi fokus selesai! Waktunya istirahat sebentar.'
          : 'Focus session complete! Time for a short break.'
        : isId
          ? 'Waktu istirahat selesai. Siap lanjut fokus?'
          : 'Break is over. Ready to focus again?';

    await showConfirmation(title, body);
  } catch (err) {
    console.error('Pomodoro alarm handler error:', err);
  }
});
