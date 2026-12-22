# XYContext

**XYContext** adalah ekstensi Chrome (Manifest V3) bertema produktivitas tenang untuk orang yang menjalani **Kuliah**, **Kerja**, dan **Belajar Skill** secara bersamaan.

## Fitur Utama (v1.0.0)
1. **Context Space / Workspace Switcher**: `Kuliah`, `Kerja`, `Belajar`, dan `Umum` (shortcut `Alt+1` sampai `Alt+4`).
2. **Tab Manager ala OneTab (per Space)**: Simpan & tutup semua tab aktif (skip tab di-pin & halaman internal Chrome), pulihkan 1 tab atau semua, deteksi & hapus duplikat URL otomatis, dan kunci (*Lock*) koleksi penting.
3. **Quick Focus / Daily Top 3 + Pomodoro**: 1 target Kuliah, 1 target Kerja, 1 target Belajar hari ini, lengkap dengan timer Pomodoro (berbasis `chrome.alarms` + badge + notifikasi).
4. **Learning Queue & Progress Tracker**: Antrean baca/tonton (`Belum`, `Lagi Dipelajari`, `Selesai`), Catatan Cepat per Space, serta indikator *streak* harian dan progres mingguan.
5. **Deadlines & Jadwal Ringkas**: Countdown deadline tugas/deliverable dan jadwal harian manual.
6. **Search & Command Palette (`Ctrl+K`)**: Cari tab terbuka, tab tersimpan, bookmark browser, learning queue, catatan cepat, atau pindah space secara instan.
7. **Toolbar Popup**: Aksi cepat dari ikon ekstensi untuk menyimpan sesi atau memasukkan tab aktif ke Learning Queue.
8. **100% Lokal & Bilingual**: Tersimpan lokal (`chrome.storage.local`), Export/Import JSON backup, Bahasa Indonesia (default) + English, dan tema Sistem/Terang/Gelap.

## Menjalankan di Lokal (Development & QA)

```bash
# Install dependencies
npm install

# Jalankan unit tests (Vitest)
npm test

# Build produksi MV3 (otomatis generate icons + typecheck + vite build)
npm run build

# Verifikasi QC manifest MV3, dimensi PNG, dan aturan CSP
npm run verify

# Jalankan E2E QA (Playwright)
npm run test:e2e

# Paketkan ZIP bersih untuk Chrome Web Store
npm run package

# Atau jalankan seluruh pipeline QA & QC sekaligus
npm run qa
```

## Memasang di Chrome (Load Unpacked)
1. Jalankan `npm run build`.
2. Buka `chrome://extensions/`.
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked**, lalu pilih folder `dist/` di dalam proyek ini.
5. Buka tab baru untuk melihat dashboard **XYContext**.

## Publish ke Chrome Web Store
Lihat checklist lengkap, justifikasi izin, dan copy listing siap pakai di [CHROMEWEBSTORE.md](./CHROMEWEBSTORE.md) serta template kebijakan privasi di [PRIVACY.md](./PRIVACY.md). File ZIP siap upload dihasilkan di `release/xycontext-v1.0.0.zip`.
