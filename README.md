<div align="center">

<img src="public/icons/icon-128.png" alt="XYContext Logo" width="88" height="88" />

# XYContext

**Dashboard produktivitas tenang untuk kuliah, kerja, dan belajar skill — langsung di New Tab Chrome.**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4f46e5?style=flat-square&logo=googlechrome&logoColor=white)](public/manifest.json)
[![React 19](https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Local First](https://img.shields.io/badge/Privacy-100%25_Local-059669?style=flat-square)](PRIVACY.md)
[![Version](https://img.shields.io/badge/version-1.5.0-d97706?style=flat-square)](CHROMEWEBSTORE.md)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue?style=flat-square)](LICENSE)

[Fitur](#-fitur-utama) · [Shortcut](#-shortcut-keyboard) · [Memasang di Chrome](#-memasang-di-chrome-load-unpacked) · [Pengembangan & QA](#-pengembangan-qa--qc) · [Privasi](#-privasi--keamanan) · [Roadmap](#-roadmap)

</div>

---

## Tentang XYContext

Aktivitas yang bercabang antara **kuliah**, **kerja**, dan **belajar skill baru** sering membuat tab browser menumpuk dan fokus terpecah. **XYContext** mengganti halaman *New Tab* Chrome menjadi ruang kerja minimalis yang memisahkan konteks tersebut — dilengkapi manajemen tab ala **OneTab**, prioritas harian, timer Pomodoro, dan pencarian instan `Ctrl+K`.

- **Minimalis & tenang** — terinspirasi dari Linear/Arc dengan dukungan tema **System / Light / Dark**.
- **100% lokal** — seluruh data tersimpan di `chrome.storage.local` tanpa server eksternal, analitik, atau pelacakan.
- **Bilingual** — mendukung **Bahasa Indonesia** (default) dan **English** yang bisa diganti kapan saja di Pengaturan.

---

## Fitur Utama

| Fitur | Ringkasan |
| --- | --- |
| **Context Spaces, Custom & Mode Gabungan** | 4 ruang kerja default (**Kuliah**, **Kerja**, **Belajar**, **Umum**) + **Custom Spaces** buatan sendiri (pilih warna aksen), atau satukan semuanya lewat mode **Semua** (`Alt+0`). |
| **Quick Bookmarks** | Speed Dial pintasan favorit per space agar situs utama (LMS, GitHub, Figma, roadmap, dll.) bisa dibuka sekali klik. |
| **Tab Manager (ala OneTab)** | Simpan & tutup semua tab aktif (*skip* tab di-pin & halaman internal Chrome), *drag-and-drop* tab antar sesi, pindah sesi antar space, *inline rename*, **Copy as Markdown**, favicon asli, deteksi duplikat URL, label sesi lama (30+ hari), dan kunci (*Lock*) koleksi penting. |
| **Daily Top 3 + Pomodoro & Blocker** | Tetapkan 1 target prioritas untuk Kuliah, Kerja, dan Belajar setiap hari. Lengkap dengan timer Pomodoro (`chrome.alarms` + badge + notifikasi), **Focus Site Blocker** ringan saat sesi fokus berjalan, dan **Launch Mode** per space. |
| **Learning Queue, Notes & Insights** | Inbox baca/tonton (*Belum*, *Lagi Dipelajari*, *Selesai*), **Catatan Markdown** per space (*checklist* interaktif + blok kode dengan tombol *copy*), *streak* harian, dan kartu **Insight Mingguan**. |
| **Deadlines & Jadwal** | Countdown otomatis untuk deadline tugas/deliverable terdekat plus daftar jadwal harian manual. |
| **Command Palette (`Ctrl+K`) & Web Search** | Kotak pencarian web di dashboard yang mengikuti *search engine default* browser (`Enter` tab ini, `Ctrl+Enter` tab baru), plus `Ctrl+K` untuk mencari tab terbuka, tab tersimpan, bookmark, catatan, learning queue, web search, atau pindah space. |
| **Toolbar Popup & Klik Kanan** | Aksi cepat dari ikon ekstensi atau klik kanan (*"Simpan ke XYContext"*) di halaman mana pun untuk simpan ke Learning Queue atau sesi tab space. |
| **Onboarding Contoh Data** | Muat contoh data realistis sekali klik (saat pertama kali buka atau dari Pengaturan) untuk langsung mencoba fitur atau mengambil screenshot Chrome Web Store. |
| **Backup JSON** | Export dan Import seluruh data dalam format JSON agar mudah dipindahkan atau dicadangkan. |

---

## Shortcut Keyboard

| Shortcut | Fungsi |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Buka Command Palette |
| `Alt+Shift+S` | *(Global)* Simpan & tutup semua tab aktif ke space saat ini |
| `Alt+0` | Pindah ke mode **Semua Workspace** (disatukan) |
| `Alt+1` | Pindah ke space **Kuliah** |
| `Alt+2` | Pindah ke space **Kerja** |
| `Alt+3` | Pindah ke space **Belajar** |
| `Alt+4` | Pindah ke space **Umum** |
| `↑` / `↓` + `Enter` | Navigasi & pilih hasil di Command Palette |
| `Esc` | Tutup Command Palette atau dialog |

---

## Memasang di Chrome (Load Unpacked)

1. Clone repository dan install dependencies:
   ```bash
   git clone https://github.com/xyukii/xycontext.git
   cd xycontext
   npm install
   ```
2. Build ekstensi untuk produksi:
   ```bash
   npm run build
   ```
3. Buka `chrome://extensions/` di Google Chrome.
4. Aktifkan **Developer mode** di pojok kanan atas.
5. Klik **Load unpacked**, lalu pilih folder `dist/`.
6. Buka tab baru untuk mulai menggunakan **XYContext**.

---

## Pengembangan, QA & QC

```bash
# Jalankan unit tests (Vitest)
npm test

# Generate icons (16/32/48/128), typecheck TypeScript, dan build MV3
npm run build

# Audit QC: validasi manifest MV3, dimensi PNG, batas deskripsi, dan aturan CSP
npm run verify

# Jalankan E2E QA (Playwright)
npm run test:e2e

# Paketkan ZIP bersih siap upload ke Chrome Web Store
npm run package

# Jalankan seluruh pipeline build → test → verify → e2e → package
npm run qa
```

### Struktur Proyek

```text
xycontext/
├── public/
│   ├── manifest.json            # Konfigurasi Chrome Extension Manifest V3
│   ├── theme-init.js            # Bootstrap tema bebas inline-script (patuh CSP MV3)
│   └── icons/                   # Ikon PNG (16, 32, 48, 128 px)
├── scripts/
│   ├── generate-icons.mjs       # Generator ikon PNG otomatis
│   ├── capture-screenshots.mjs  # Generator screenshot 1280×800 & promo tile CWS
│   ├── verify-extension.mjs     # Skrip audit QC MV3 & CSP
│   └── package-cws.mjs          # Packaging ZIP untuk Chrome Web Store
├── src/
│   ├── background/              # MV3 Service Worker (alarms, badge, notifications)
│   ├── components/              # Komponen UI Dashboard & native <dialog>
│   ├── core/                    # Logika domain (tabs, pomodoro, streak, storage, i18n, backup)
│   ├── dashboard/               # Entry point halaman New Tab
│   ├── popup/                   # Entry point Toolbar Popup
│   ├── styles/                  # Tailwind v4 + token warna light-dark()
│   └── __tests__/               # Unit tests (Vitest)
├── e2e/                         # E2E QA tests (Playwright)
├── CHROMEWEBSTORE.md            # Listing, justifikasi izin, & checklist CWS
└── PRIVACY.md                   # Kebijakan privasi (100% lokal)
```

---

## Privasi & Keamanan

XYContext dirancang **local-first** tanpa backend maupun pelacak pihak ketiga. Ringkasan izin yang digunakan:

| Izin | Tujuan |
| --- | --- |
| `tabs` | Membaca judul & URL tab aktif untuk menyimpan, menduplikasi, mencari, dan memulihkan sesi tab. |
| `storage` | Menyimpan seluruh data dashboard secara lokal di browser. |
| `bookmarks` | Menampilkan hasil bookmark bawaan Chrome saat mencari di `Ctrl+K`. |
| `alarms` | Menjalankan akhir sesi Pomodoro secara andal meski service worker sedang tidur. |
| `notifications` | Menampilkan notifikasi konfirmasi Pomodoro selesai & penyimpanan menu klik kanan. |
| `contextMenus` | Menambahkan menu klik kanan *"Simpan ke XYContext"* untuk menyimpan halaman/tautan langsung ke Learning Queue atau Tab Session. |
| `search` | Menjalankan pencarian web menggunakan *search engine default* yang diatur di browser pengguna. |

Tidak ada `host_permissions` (`<all_urls>`). Detail lengkap tersedia di [PRIVACY.md](./PRIVACY.md).

---

## Publish ke Chrome Web Store

- Checklist lengkap, copy listing, dan justifikasi izin: [CHROMEWEBSTORE.md](./CHROMEWEBSTORE.md)
- Output paket siap upload: `release/xycontext-v1.5.0.zip` (dihasilkan oleh `npm run package`)
- Generator screenshot Chrome Web Store (`1280×800`): `npm run screenshots`

---

## Roadmap

- [x] **v1.1** — Quick Bookmarks / Speed Dial per space, *inline rename* sesi tab, *Copy as Markdown*, dan favicon asli situs
- [x] **v1.1** — Context Menu klik kanan (*"Simpan ke XYContext"*) & onboarding sample data
- [x] **v1.2** — Catatan Markdown dengan *checklist* & blok kode, *Launch Mode* per space, shortcut global `Alt+Shift+S`, dan ringkasan **Insight Mingguan**
- [x] **v1.2** — *Drag-and-drop* tab antar sesi, pindah sesi antar space, label sesi lama (30+ hari), dan skrip auto-screenshot CWS
- [x] **v1.3** — **Unified Workspace Mode** (`Semua` / `Terpisah`, shortcut `Alt+0`) dengan grid Catatan Markdown 2×2
- [x] **v1.4** — Pencarian web mengikuti *search engine default* browser di Dashboard & Command Palette (`Ctrl+K`)
- [x] **v1.5** — **Custom Spaces** (tambah/hapus dengan warna aksen) & **Focus Site Blocker** ringan saat timer Pomodoro Fokus berjalan
- [ ] **v1.6 / v2.0** — Lihat roadmap lengkap di [plan.md](./plan.md)

---

## License

Dilisensikan di bawah **Apache License 2.0** — lihat file [LICENSE](./LICENSE).

---

<div align="center">

Dibuat untuk tetap fokus di antara kuliah, kerja, dan belajar.

</div>
