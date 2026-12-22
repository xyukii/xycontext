# XYContext — Feature Plan & Future Roadmap

> Last Updated: 2026-12-23
> License: Apache-2.0

Dokumen ini mencatat rencana pengembangan fitur **XYContext** setelah rilis **v1.5.0** agar prioritas tetap fokus, ringan, dan ramah review Chrome Web Store.

---

## Shipped (v1.0 – v1.5)
- **v1.0.0** — 4 Context Spaces (`Kuliah`, `Kerja`, `Belajar`, `Umum`), Tab Manager ala OneTab, Daily Top 3 + Pomodoro, Learning Queue + Quick Notes + Streak, Deadlines & Schedule, `Ctrl+K` Command Palette, ID/EN i18n, System/Light/Dark theme, JSON Export/Import backup.
- **v1.1.0** — Quick Bookmarks / Speed Dial per Space, inline rename sesi, Copy as Markdown, favicon asli situs, Context Menu klik kanan (*"Simpan ke XYContext"*), dan Onboarding sample data.
- **v1.2.0** — Catatan Markdown (checklist interaktif & blok kode dengan tombol salin), Launch Mode per Space, Global Shortcut `Alt+Shift+S`, Weekly Insights card, drag-and-drop tab antar sesi, pindah sesi antar space, stale tab badge (30+ hari), dan skrip screenshot CWS (`1280×800`).
- **v1.3.0** — Unified Workspace Mode (`Semua` / `Terpisah`, shortcut `Alt+0`) dengan grid Catatan Markdown 2×2.
- **v1.4.0** — Web Search Bar & aksi `"Cari di Web"` pada `Ctrl+K` yang mengikuti search engine default browser (`chrome.search`).
- **v1.5.0** — **Custom Spaces** (tambah/rename/hapus space dengan pilihan warna aksen), **Focus Site Blocker** ringan saat timer Pomodoro berjalan, dan **Apache-2.0 LICENSE**.

---

## Planned Backlog

### 1. Auto-Backup Berkala & Import Bookmark Chrome (`v1.6`)
- **Tujuan**: Mengurangi risiko kehilangan data lokal dan mempermudah migrasi bookmark lama ke **XYContext**.
- **Rincian**:
  - Opsi pengingat backup berkala (misal setiap 7 / 30 hari) dengan satu klik unduh JSON.
  - Import folder bookmark Chrome tertentu langsung menjadi **Quick Bookmarks** atau **Tab Session** pada space pilihan.
  - Deteksi & pencegahan duplikat URL saat import.

### 2. Custom Layout / Widget Toggle (`v1.6`)
- **Tujuan**: Memberikan kendali penuh kepada pengguna yang ingin tampilan super minimalis.
- **Rincian**:
  - Toggle tampil/sembunyi untuk setiap widget: `Web Search Bar`, `Quick Bookmarks`, `Fokus Hari Ini`, `Pomodoro`, `Insight Mingguan`, `Learning Queue`, `Catatan Markdown`, `Deadline Terdekat`, `Jadwal Hari Ini`.
  - Preset cepat: *Minimal*, *Seimbang (Default)*, dan *Lengkap*.

### 3. Sinkronisasi Lintas Perangkat Opsional (`v2.0`)
- **Tujuan**: Pengguna multi-device tetap bisa menjaga preferensi dan jadwal tetap sinkron.
- **Opsi yang dipertimbangkan**:
  - **`chrome.storage.sync` (ringan)**: Sinkronisasi preferensi tema, bahasa, Custom Spaces, dan Daily Top 3 (dalam batas kuota 100KB).
  - **Google Calendar Read-Only (`chrome.identity`)**: Menarik jadwal kuliah/meeting hari ini langsung ke widget *Jadwal Hari Ini*. *(Catatan: memerlukan verifikasi OAuth Google & update justifikasi privasi di Chrome Web Store.)*

### 4. Enhancement Tambahan (Backlog Jangka Panjang)
- Export/Import daftar tab sebagai file HTML kompatibel OneTab / Bookmark.
- *Snooze* tab session (jadwalkan sesi muncul kembali pada tanggal tertentu via `chrome.alarms`).
- Pengujian E2E Chrome Extension asli (Playwright `load-extension` pada `dist/`).
