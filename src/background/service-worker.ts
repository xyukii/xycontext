import { APP_STATE_KEY, createDefaultState } from '../core/defaults';
import { completePomodoroPhase } from '../core/pomodoro';
import { normalizeLoadedState } from '../core/storage';

const POMODORO_ALARM = 'xycontext_pomodoro_end';

// Top-level listeners required by Manifest V3 ephemeral service workers
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    const existing = await chrome.storage.local.get(APP_STATE_KEY);
    if (!existing[APP_STATE_KEY]) {
      await chrome.storage.local.set({ [APP_STATE_KEY]: createDefaultState() });
    }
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

    await chrome.notifications.create(`pomo_${Date.now()}`, {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
      title,
      message: body,
    });
  } catch (err) {
    console.error('Pomodoro alarm handler error:', err);
  }
});
