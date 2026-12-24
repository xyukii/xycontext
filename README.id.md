<div align="center">

<img src="public/icons/icon-128.png" alt="Logo XYContext" width="84" height="84" />

# XYContext

**Dashboard New Tab tenang dan 100% lokal untuk kuliah, kerja, dan belajar skill.**

[English](README.md) · [Bahasa Indonesia](README.id.md)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4f46e5?style=flat-square&logo=googlechrome&logoColor=white)](public/manifest.json)
[![Version](https://img.shields.io/badge/version-1.5.0-d97706?style=flat-square)](CHROMEWEBSTORE.md)
[![React 19](https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Local First](https://img.shields.io/badge/privacy-100%25_local-059669?style=flat-square)](PRIVACY.md)
[![License](https://img.shields.io/badge/license-Apache_2.0-2563eb?style=flat-square)](LICENSE)

<!-- Ganti tautan dengan URL Chrome Web Store setelah lolos review -->
[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Segera_Hadir-1e293b?style=for-the-badge&logo=googlechrome&logoColor=white)](CHROMEWEBSTORE.md)

[Fitur](#fitur) · [Perbandingan](#kenapa-xycontext) · [Shortcut](#shortcut-keyboard) · [Instalasi](#instalasi) · [Pengembangan](#pengembangan-qa--qc) · [Privasi](#privasi--izin) · [FAQ](#faq) · [Kontribusi](#kontribusi)

</div>

<br />

<p align="center">
  <img src="screenshots/dashboard-kuliah-light.png" alt="Dashboard XYContext — Mode Terang (Space Kuliah)" width="100%" />
</p>

<table align="center">
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/command-palette-dark.png" alt="Command Palette (Ctrl+K) Mode Gelap" width="100%" />
      <br /><sub><b>Command Palette (Ctrl+K)</b> — cari tab, bookmark, catatan, dan web</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/workspace-kerja-dark.png" alt="Space Kerja Mode Gelap" width="100%" />
      <br /><sub><b>Space Kerja — Mode Gelap</b> — aksen tenang, sesi tab, dan insight mingguan</sub>
    </td>
  </tr>
</table>

---

## Kenapa XYContext?

Saat browser mencampur materi kuliah, pekerjaan, dan tutorial belajar, tab cepat menumpuk dan fokus mudah pecah. **XYContext** mengubah halaman *New Tab* Chrome menjadi ruang kerja rapi yang menggabungkan **manajemen tab ala OneTab**, **Context Spaces**, prioritas harian, timer Pomodoro, dan pencarian instan — tanpa akun maupun ketergantungan cloud.

| Kemampuan | XYContext | OneTab | New Tab Bawaan |
| --- | :---: | :---: | :---: |
| **Context Spaces** terpisah + custom space | Ya | — | — |
| Mode gabungan **Semua Workspace** (`Alt+0`) | Ya | — | — |
| Simpan & tutup tab + pulihkan 1 atau semua | Ya | Ya | — |
| Deteksi duplikat & **Kunci** koleksi tab | Ya | Ya | — |
| Daily Top 3 + Pomodoro + **Focus Site Blocker** | Ya | — | — |
| Catatan Markdown (checklist & copy kode) | Ya | — | — |
| Learning Queue, streak & insight mingguan | Ya | — | — |
| `Ctrl+K` terpadu + search engine default | Ya | — | Pencarian saja |
| 100% lokal + backup JSON | Ya | Ya | Sinkron Google |

---

## Fitur

| Fitur | Ringkasan |
| --- | --- |
| **Context Spaces & Custom Spaces** | Pisahkan **Kuliah**, **Kerja**, **Belajar**, dan **Umum** — atau buat space sendiri dengan pilihan warna aksen. Beralih ke **Semua** (`Alt+0`) kapan saja untuk tampilan gabungan. |
| **Quick Bookmarks** | Speed Dial pintasan favorit per space untuk situs yang paling sering dibuka (LMS, GitHub, Figma, dokumentasi). |
| **Tab Manager (ala OneTab)** | Simpan & tutup tab yang tidak di-pin, *drag-and-drop* tab antar sesi, pindah sesi antar space, *inline rename*, **Copy as Markdown**, favicon asli, deteksi duplikat, badge sesi lama (`30+ hari`), dan **Kunci** koleksi penting. |
| **Daily Top 3 + Pomodoro & Blocker** | 1 target prioritas masing-masing untuk Kuliah, Kerja, dan Belajar. Dilengkapi timer Pomodoro berbasis `chrome.alarms`, badge toolbar, notifikasi, **Launch Mode**, dan **Focus Site Blocker** ringan. |
| **Learning Queue & Catatan Markdown** | Inbox baca/tonton (`Belum` / `Lagi Dipelajari` / `Selesai`), streak harian, **Insight Mingguan**, serta catatan Markdown aman dengan *checklist* interaktif dan blok kode (*copy*) — tampil 2×2 di mode **Semua**. |
| **Deadline & Jadwal Hari Ini** | Countdown otomatis untuk tugas/deliverable terdekat plus agenda harian manual. |
| **Web Search & Command Palette (`Ctrl+K`)** | Kotak pencarian web mengikuti **search engine default browser** (`Enter` tab ini, `Ctrl+Enter` tab baru), plus `Ctrl+K` untuk mencari tab terbuka, tab tersimpan, bookmark Chrome, learning queue, catatan, web, atau pindah space. |
| **Toolbar Popup & Klik Kanan** | Simpan tab atau tambahkan halaman aktif dari ikon toolbar, atau klik kanan halaman/tautan → **Simpan ke XYContext**. |
| **Onboarding & Backup JSON** | Tombol contoh data sekali klik untuk mencoba fitur atau mengambil screenshot, plus Export/Import JSON. |
| **Bilingual & Tema Adaptif** | Bahasa Indonesia & English; tema System, Light, dan Dark dengan animasi halus yang menghormati `prefers-reduced-motion`. |

---

## Shortcut Keyboard

| Shortcut | Fungsi |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Buka Command Palette |
| `Alt+Shift+S` | *(Global)* Simpan & tutup semua tab aktif ke space aktif |
| `Alt+0` | Pindah ke mode **Semua Workspace** (disatukan) |
| `Alt+1` – `Alt+4` | Pindah ke **Kuliah**, **Kerja**, **Belajar**, atau **Umum** |
| `↑` / `↓` + `Enter` | Navigasi & pilih hasil di Command Palette |
| `Esc` | Tutup Command Palette atau dialog |

---

## Instalasi

### Chrome Web Store *(disarankan)*
Setelah lolos review, pasang **XYContext** langsung dari Chrome Web Store. *(Detail listing dicatat di [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md).)*

### Load Unpacked (dari source code)
```bash
git clone https://github.com/xyukii/xycontext.git
cd xycontext
npm install
npm run build
```
1. Buka `chrome://extensions/` di Google Chrome.
2. Aktifkan **Developer mode** di pojok kanan atas.
3. Klik **Load unpacked** dan pilih folder `dist/`.
4. Buka tab baru untuk mulai memakai **XYContext**.

---

## Pengembangan, QA & QC

```bash
npm test             # Unit tests (Vitest)
npm run build        # Generate ikon PNG, typecheck (tsc), dan build MV3 dist/
npm run verify       # Audit QC: manifest MV3, dimensi PNG, batas deskripsi & CSP
npm run test:e2e     # E2E QA tests (Playwright)
npm run screenshots  # Ambil screenshot 1280×800 & promo tile 440×280
npm run package      # Buat paket bersih release/xycontext-v1.5.0.zip
npm run qa           # Pipeline penuh: build → test → verify → test:e2e → package
```

<details>
<summary><b>Struktur Proyek</b></summary>

```text
xycontext/
├── public/
│   ├── manifest.json            # Konfigurasi Manifest V3
│   ├── theme-init.js            # Bootstrap tema patuh CSP
│   └── icons/                   # Ikon PNG otomatis (16, 32, 48, 128 px)
├── scripts/
│   ├── generate-icons.mjs       # Generator ikon PNG
│   ├── capture-screenshots.mjs  # Generator screenshot & promo tile CWS
│   ├── verify-extension.mjs     # Gerbang QC MV3 & CSP
│   └── package-cws.mjs          # Packager ZIP bersih
├── screenshots/                 # Aset listing CWS (1280×800 & 440×280)
├── src/
│   ├── background/              # Service worker MV3 (alarms, contextMenus, commands, blocker)
│   ├── components/              # Komponen UI Dashboard & native <dialog>
│   ├── core/                    # Logika domain (tabs, search, blocker, pomodoro, streak, storage, i18n, backup)
│   ├── dashboard/               # Entry point New Tab
│   ├── focus-block/             # Halaman pengingat Focus Site Blocker
│   ├── popup/                   # Entry point Toolbar Popup
│   ├── styles/                  # Tailwind v4, token light-dark() & sistem animasi
│   └── __tests__/               # Unit tests (Vitest)
├── e2e/                         # E2E QA tests (Playwright)
├── plan.md                      # Backlog fitur lanjutan (v1.6 – v2.0)
├── CHROMEWEBSTORE.md            # Copy listing & justifikasi izin CWS
├── PRIVACY.md                   # Kebijakan privasi 100% lokal
└── LICENSE                      # Apache License 2.0
```

</details>

---

## Privasi & Izin

XYContext bekerja **100% lokal** — tanpa server eksternal, tanpa analitik, tanpa iklan, dan tanpa izin `<all_urls>`.

| Izin | Alasan Penggunaan |
| --- | --- |
| `tabs` | Membaca judul/URL tab untuk menyimpan, menghapus duplikat, memulihkan, mencari, dan menampilkan pengingat fokus saat Pomodoro berjalan. |
| `storage` | Menyimpan seluruh data space, sesi tab, catatan, target, streak, dan pengaturan secara lokal. |
| `bookmarks` | Menampilkan hasil bookmark bawaan browser saat mencari melalui `Ctrl+K`. |
| `alarms` | Menjalankan akhir sesi Pomodoro secara andal meski service worker sedang tidur. |
| `notifications` | Menampilkan notifikasi saat sesi Pomodoro selesai atau setelah menyimpan via klik kanan. |
| `contextMenus` | Menambahkan menu klik kanan **Simpan ke XYContext** pada halaman dan tautan. |
| `search` | Mengirim query pencarian ke *search engine default* yang diatur pengguna di Chrome. |

Baca kebijakan lengkapnya di [PRIVACY.md](PRIVACY.md).

---

## FAQ

<details>
<summary><b>Apakah data browsing saya dikirim ke mana pun?</b></summary>
<br />
Tidak. Seluruh data tersimpan lokal di <code>chrome.storage.local</code> pada browser kamu. Tanpa pelacak, tanpa telemetri, dan tanpa request ke pihak ketiga.
</details>

<details>
<summary><b>Bagaimana jika saya pindah laptop atau install ulang Chrome?</b></summary>
<br />
Karena data disimpan secara lokal, gunakan <b>Pengaturan → Export JSON</b> secara berkala untuk membuat cadangan, lalu pulihkan kapan saja dengan <b>Import JSON</b>.
</details>

<details>
<summary><b>Search engine apa yang dipakai oleh kotak pencarian?</b></summary>
<br />
Otomatis mengikuti <i>search engine default</i> yang kamu atur di Pengaturan Chrome (Google, DuckDuckGo, Bing, Brave, Ecosia, atau custom) melalui API resmi <code>chrome.search</code>.
</details>

<details>
<summary><b>Kalau saya menghapus Custom Space, apakah tab tersimpan ikut hilang?</b></summary>
<br />
Tidak. Seluruh sesi tab, pintasan, dan learning queue di space tersebut otomatis dipindahkan ke space <b>Umum</b>.
</details>

---

## Roadmap

Rencana berikutnya (auto-backup & import bookmark Chrome, toggle widget, opsi `chrome.storage.sync`, dan sinkronisasi Google Calendar read-only) dicatat di [plan.md](plan.md).

---

## Kontribusi

Kontribusi sangat terbuka!

1. **Laporan bug & permintaan fitur**: buat issue baru di [GitHub Issues](https://github.com/xyukii/xycontext/issues).
2. **Pull request**: fork repo, buat branch baru, jaga perubahan tetap fokus, dan pastikan `npm run qa` lolos sebelum mengirim PR.

---

## Lisensi

Dilisensikan di bawah **Apache License 2.0** — Copyright 2026 **xyukii**. Lihat [LICENSE](LICENSE) untuk detail lengkap.
