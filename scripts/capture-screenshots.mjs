import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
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

  // 1. Light mode dashboard with sample data (Kuliah)
  await page.goto(`${BASE_URL}/newtab.html`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Muat Contoh Data' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: resolve(OUT_DIR, 'dashboard-kuliah-light.png') });
  console.log('Saved screenshots/dashboard-kuliah-light.png');

  // 2. Dark mode + Command Palette (Ctrl+K)
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByRole('button', { name: 'Gelap' }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(OUT_DIR, 'command-palette-dark.png') });
  console.log('Saved screenshots/command-palette-dark.png');

  // 3. Kerja space in Dark Mode
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Kerja' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(OUT_DIR, 'workspace-kerja-dark.png') });
  console.log('Saved screenshots/workspace-kerja-dark.png');
} finally {
  if (browser) await browser.close();
  server.kill();
}
