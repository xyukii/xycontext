import { test, expect } from '@playwright/test';

test.describe('XYContext Dashboard E2E QA', () => {
  test('switches Context Spaces and isolates Quick Notes & Sessions', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Default space is Kuliah
    await expect(page.getByRole('heading', { level: 1, name: 'Kuliah' })).toBeVisible();

    const noteArea = page.locator('textarea');
    await noteArea.fill('Catatan LMS Algoritma');

    // Switch to Kerja
    await page.getByRole('button', { name: 'Kerja' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Kerja' })).toBeVisible();
    await expect(noteArea).toHaveValue('');
    await noteArea.fill('Standup sprint backlog');

    // Switch back to Kuliah — note persists
    await page.getByRole('button', { name: 'Kuliah' }).click();
    await expect(noteArea).toHaveValue('Catatan LMS Algoritma');
  });

  test('manages manual tab links, Lock, and duplicate badge', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Simpan tab manual' }).click();
    await page.getByPlaceholder('https://... atau judul tautan').fill('https://example.com/paper');
    await page.getByPlaceholder('Judul (opsional)').fill('Jurnal Skripsi');
    await page.locator('section:has(#tab-manager-heading) form button[type="submit"]').click();

    await expect(page.getByRole('main').getByText('Jurnal Skripsi')).toBeVisible();

    // Add duplicate link
    await page.getByRole('button', { name: 'Simpan tab manual' }).click();
    await page.getByPlaceholder('https://... atau judul tautan').fill('https://example.com/paper#intro');
    await page.getByPlaceholder('Judul (opsional)').fill('Jurnal Skripsi Dup');
    await page.locator('section:has(#tab-manager-heading) form button[type="submit"]').click();

    await expect(page.getByText('1 duplikat')).toBeVisible();
    await page.getByText('1 duplikat').click();
    await expect(page.getByText('1 duplikat')).toBeHidden();

    // Lock session
    await page.getByRole('button', { name: 'Kunci koleksi' }).click();
    await expect(page.getByText('Terkunci')).toBeVisible();
  });

  test('supports Daily Top 3, Pomodoro, Learning Queue streak, Deadlines, and Ctrl+K', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Daily Focus
    await page.getByPlaceholder('1 target kuliah hari ini...').fill('Revisi Bab 2');
    await expect(page.getByPlaceholder('1 target kuliah hari ini...')).toHaveValue('Revisi Bab 2');

    // Pomodoro start/pause
    await page.getByRole('button', { name: 'Mulai', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Jeda' })).toBeVisible();
    await page.getByRole('button', { name: 'Jeda' }).click();

    // Learning queue & streak
    await page.getByPlaceholder('Judul materi, artikel, atau video...').fill('Belajar TypeScript');
    await page.locator('section:has(#learning-heading) button[type="submit"]').click();
    await expect(page.getByRole('main').getByText('Belajar TypeScript')).toBeVisible();
    await page.getByLabel('Status Belajar TypeScript').selectOption('done');
    await expect(page.getByText('1 hari streak')).toBeVisible();

    // Deadlines
    await page.getByPlaceholder('Nama tugas atau deliverable...').fill('Submit Tugas Akhir');
    await page.locator('section:has(#deadlines-heading) button[type="submit"]').click();
    await expect(page.getByRole('main').getByText('Submit Tugas Akhir')).toBeVisible();

    // Schedule today
    await page.getByPlaceholder('Agenda atau kelas...').fill('Kelas Basis Data');
    await page.locator('section:has(#schedule-heading) button[type="submit"]').click();
    await expect(page.getByRole('main').getByText('Kelas Basis Data')).toBeVisible();

    // Command Palette (Ctrl+K)
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(palette).toBeVisible();
    await palette.getByPlaceholder(/Ketik untuk mencari/).fill('TypeScript');
    await expect(palette.getByText('Belajar TypeScript')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(palette).toBeHidden();
  });

  test('switches language to English and theme to Dark in Settings', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Pengaturan' }).click();
    const idDialog = page.getByRole('dialog', { name: 'Pengaturan' });
    await expect(idDialog).toBeVisible();

    await idDialog.getByRole('button', { name: 'English' }).click();
    const enDialog = page.getByRole('dialog', { name: 'Settings' });
    await expect(enDialog).toBeVisible();
    await enDialog.getByRole('button', { name: 'Dark' }).click();

    const colorScheme = await page
      .locator('meta[name="color-scheme"]')
      .getAttribute('content');
    expect(colorScheme).toBe('dark');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { level: 1, name: 'University' })).toBeVisible();
  });

  test('loads onboarding sample data, adds Quick Bookmark, and renames session inline', async ({
    page,
  }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Onboarding banner appears when empty
    await expect(page.getByText('Selamat datang di XYContext')).toBeVisible();
    await page.getByRole('button', { name: 'Muat Contoh Data' }).click();
    await expect(page.getByRole('heading', { name: 'Riset Skripsi — Bab 2' })).toBeVisible();
    await expect(page.getByRole('main').getByText('Google Scholar')).toBeVisible();

    // Add a Quick Bookmark
    await page.getByRole('button', { name: 'Tambah Pintasan' }).click();
    await page.getByPlaceholder('Nama, mis. GitHub').fill('SIAKAD');
    await page.getByPlaceholder('https://...').fill('https://siakad.example.ac.id');
    await page.locator('section:has(#speed-dial-heading) button[type="submit"]').click();
    await expect(page.getByRole('main').getByText('SIAKAD', { exact: true })).toBeVisible();

    // Inline rename session
    await page.getByRole('button', { name: 'Riset Skripsi — Bab 2' }).click();
    const renameInput = page.getByLabel('Ubah nama sesi');
    await renameInput.fill('Skripsi Final');
    await page.getByRole('button', { name: 'Simpan nama' }).click();
    await expect(page.getByRole('heading', { name: 'Skripsi Final' })).toBeVisible();

    // Copy as Markdown button clickable without error
    await page.getByRole('button', { name: 'Salin Markdown' }).click();
    await expect(page.getByText('Daftar tab disalin sebagai Markdown.')).toBeVisible();
  });

  test('supports v1.2 Markdown notes, Launch Mode, Weekly Insights, and moving session', async ({
    page,
  }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Muat Contoh Data' }).click();

    // Weekly Insights card visible with sample data
    await expect(page.getByRole('heading', { name: 'Insight Mingguan' })).toBeVisible();
    await expect(page.getByText('24')).toBeVisible();

    // Markdown Notes with checklist & code block preview
    const noteArea = page.locator('textarea');
    await noteArea.fill('# Target\n- [ ] Kerjakan slide\n```bash\nnpm run qa\n```');
    await page.getByRole('button', { name: 'Pratinjau' }).click();
    await expect(page.getByText('Kerjakan slide')).toBeVisible();
    const cb = page.locator('input[type="checkbox"]').first();
    await cb.check();
    await expect(cb).toBeChecked();
    await expect(page.getByText('npm run qa')).toBeVisible();

    // Move session to Kerja space — automatically switches to Kerja so it never disappears
    await page.getByLabel('Pindah ke space').first().selectOption('kerja');
    await expect(page.getByRole('heading', { level: 1, name: 'Kerja' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Riset Skripsi — Bab 2' })).toBeVisible();

    // Launch Mode button
    await page.getByRole('button', { name: /Mulai Mode Kerja/ }).click();
    await expect(page.getByText(/Mode Kerja aktif/)).toBeVisible();
  });

  test('switches between Split and Unified (Semua) Workspace Mode', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Muat Contoh Data' }).click();

    // Switch to Unified mode via Header "Semua" button
    await page.getByRole('navigation', { name: 'Context Spaces' }).getByRole('button', { name: 'Semua', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Semua Workspace' })).toBeVisible();

    // Sessions from multiple spaces appear together
    await expect(page.getByRole('heading', { name: 'Riset Skripsi — Bab 2' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sprint Planning & Repo' })).toBeVisible();

    // All 4 space note editors appear in 2x2 grid
    await expect(page.locator('textarea')).toHaveCount(4);

    // Switch back to Split mode via Kuliah button
    await page.getByRole('button', { name: 'Kuliah', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Kuliah' })).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(1);
  });

  test('shows WebSearchBar and Command Palette web search option', async ({ page }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Dashboard web search bar present & submits cleanly
    const searchForm = page.getByRole('search', { name: 'Cari di Web' });
    const searchInput = searchForm.getByPlaceholder(/Cari di web/);
    await expect(searchInput).toBeVisible();
    await expect(searchForm.getByRole('button', { name: 'Cari' })).toBeDisabled();
    await searchInput.fill('typescript tutorial');
    await expect(searchForm.getByRole('button', { name: 'Cari' })).toBeEnabled();

    // Command Palette shows "Cari di Web" entry when typing a query
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command Palette' });
    await palette.getByPlaceholder(/Ketik untuk mencari/).fill('belajar vite');
    await expect(palette.getByText('Cari "belajar vite" di web')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('creates a Custom Space and adds a Focus Site Blocker domain in Settings', async ({
    page,
  }) => {
    await page.goto('/newtab.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: 'Pengaturan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Pengaturan' });

    // Create custom space "Skripsi"
    await dialog.getByPlaceholder('Nama space, mis. Skripsi').fill('Skripsi');
    await dialog.getByPlaceholder('Deskripsi singkat (opsional)').fill('Riset & bimbingan');
    await dialog.locator('form:has(input[placeholder*="Skripsi"]) button[type="submit"]').click();
    await expect(dialog.getByText('Skripsi')).toBeVisible();

    // Add blocked domain "instagram.com"
    await dialog.getByPlaceholder(/instagram\.com/).fill('https://www.instagram.com/feed');
    await dialog.locator('form:has(input[placeholder*="instagram"]) button[type="submit"]').click();
    await expect(dialog.getByText('instagram.com', { exact: true })).toBeVisible();

    await page.keyboard.press('Escape');

    // Custom space appears in header navigation & switches cleanly
    await page.getByRole('navigation', { name: 'Context Spaces' }).getByRole('button', { name: 'Skripsi' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Skripsi' })).toBeVisible();
  });
});
