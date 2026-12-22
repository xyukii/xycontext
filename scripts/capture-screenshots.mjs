import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT_DIR = resolve(process.cwd(), 'screenshots');
mkdirSync(OUT_DIR, { recursive: true });

const PORT = 4175;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function startPreview() {
  return spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { stdio: 'ignore', shell: process.platform === 'win32' },
  );
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for server startup
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not respond at ${url}`);
}

async function dismissToastIfPresent(page) {
  const dismissBtn = page.getByRole('button', { name: 'Dismiss notification' });
  if ((await dismissBtn.count()) > 0) {
    await dismissBtn.first().click();
    await page.waitForTimeout(200);
  }
}

const server = startPreview();
let browser;

try {
  await waitForServer(`${BASE_URL}/newtab.html`);

  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    headless: true,
  });

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  // 1. Light mode dashboard with sample data (Kuliah) — toast dismissed
  await page.goto(`${BASE_URL}/newtab.html`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Muat Contoh Data' }).click();
  await dismissToastIfPresent(page);
  await page.waitForTimeout(550);
  await page.screenshot({ path: resolve(OUT_DIR, 'dashboard-kuliah-light.png') });
  console.log('Saved screenshots/dashboard-kuliah-light.png (1280x800)');

  // 2. Dark mode + Command Palette (Ctrl+K) — toast dismissed
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByRole('button', { name: 'Gelap' }).click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(380);
  await page.screenshot({ path: resolve(OUT_DIR, 'command-palette-dark.png') });
  console.log('Saved screenshots/command-palette-dark.png (1280x800)');

  // 3. Kerja space in Dark Mode
  await page.keyboard.press('Escape');
  await page.waitForTimeout(260);
  await page.getByRole('button', { name: 'Kerja' }).click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: resolve(OUT_DIR, 'workspace-kerja-dark.png') });
  console.log('Saved screenshots/workspace-kerja-dark.png (1280x800)');

  // 4. Small Promo Tile (440x280 PNG) for Chrome Web Store
  const iconB64 = readFileSync(resolve(process.cwd(), 'public', 'icons', 'icon-128.png')).toString(
    'base64',
  );
  const promoPage = await browser.newPage({ viewport: { width: 440, height: 280 } });
  await promoPage.setContent(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 440px;
        height: 280px;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        background:
          radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.34), transparent 52%),
          radial-gradient(circle at 18% 88%, rgba(16, 185, 129, 0.22), transparent 50%),
          linear-gradient(135deg, #111522 0%, #161b2c 55%, #121726 100%);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 32px;
        overflow: hidden;
      }
      .brand { display: flex; align-items: center; gap: 14px; }
      .brand img { width: 52px; height: 52px; border-radius: 14px; box-shadow: 0 10px 26px rgba(0,0,0,0.45); }
      h1 { font-size: 28px; font-weight: 700; letter-spacing: -0.03em; }
      p { margin-top: 14px; font-size: 13.5px; line-height: 1.5; color: #cbd5e1; max-width: 360px; }
      .pills { margin-top: 18px; display: flex; gap: 8px; flex-wrap: wrap; }
      .pill {
        font-size: 11px;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.14);
        background: rgba(255,255,255,0.06);
        color: #e2e8f0;
      }
      .pill.k { border-color: rgba(129,140,248,0.45); color: #c7d2fe; }
      .pill.w { border-color: rgba(52,211,153,0.45); color: #a7f3d0; }
      .pill.l { border-color: rgba(251,191,36,0.45); color: #fde68a; }
    </style>
  </head>
  <body>
    <div class="brand">
      <img src="data:image/png;base64,${iconB64}" alt="XYContext" />
      <h1>XYContext</h1>
    </div>
    <p>Calm local-first dashboard with Context Spaces, OneTab-style sessions, Pomodoro, Markdown notes &amp; Ctrl+K.</p>
    <div class="pills">
      <span class="pill k">Kuliah</span>
      <span class="pill w">Kerja</span>
      <span class="pill l">Belajar</span>
      <span class="pill">100% Local</span>
    </div>
  </body>
</html>`);
  await promoPage.waitForTimeout(150);
  await promoPage.screenshot({ path: resolve(OUT_DIR, 'promo-small-440x280.png') });
  console.log('Saved screenshots/promo-small-440x280.png (440x280)');
} finally {
  if (browser) await browser.close();
  server.kill();
}
