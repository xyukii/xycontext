<div align="center">

<img src="public/icons/icon-128.png" alt="XYContext Logo" width="84" height="84" />

# XYContext

**A calm, local-first New Tab dashboard for university, work, and self-learning.**

[English](README.md) · [Bahasa Indonesia](README.id.md)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4f46e5?style=flat-square&logo=googlechrome&logoColor=white)](public/manifest.json)
[![Version](https://img.shields.io/badge/version-1.5.0-d97706?style=flat-square)](CHROMEWEBSTORE.md)
[![React 19](https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Local First](https://img.shields.io/badge/privacy-100%25_local-059669?style=flat-square)](PRIVACY.md)
[![License](https://img.shields.io/badge/license-Apache_2.0-2563eb?style=flat-square)](LICENSE)

<!-- Replace href with your live Chrome Web Store URL once approved -->
[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Coming_Soon-1e293b?style=for-the-badge&logo=googlechrome&logoColor=white)](CHROMEWEBSTORE.md)

[Features](#features) · [Compare](#why-xycontext) · [Shortcuts](#keyboard-shortcuts) · [Install](#install) · [Development](#development-qa--qc) · [Privacy](#privacy--permissions) · [FAQ](#faq) · [Contributing](#contributing)

</div>

<br />

<p align="center">
  <img src="screenshots/dashboard-kuliah-light.png" alt="XYContext Dashboard — Light Mode (University Space)" width="100%" />
</p>

<table align="center">
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/command-palette-dark.png" alt="XYContext Command Palette (Ctrl+K) in Dark Mode" width="100%" />
      <br /><sub><b>Command Palette (Ctrl+K)</b> — search tabs, bookmarks, notes, and web</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/workspace-kerja-dark.png" alt="XYContext Work Space in Dark Mode" width="100%" />
      <br /><sub><b>Work Space — Dark Mode</b> — calm accents, sessions, and weekly insights</sub>
    </td>
  </tr>
</table>

---

## Why XYContext?

When your browser mixes lectures, work tickets, and tutorials, tabs pile up and context gets lost. **XYContext** replaces Chrome's New Tab with a quiet, structured workspace — combining **OneTab-style tab management**, **Context Spaces**, daily priorities, a Pomodoro timer, and instant search — with zero accounts or cloud lock-in.

| Capability | XYContext | OneTab | Default New Tab |
| --- | :---: | :---: | :---: |
| Separate **Context Spaces** + custom spaces | Yes | — | — |
| **Unified (`All`)** view toggle | Yes | — | — |
| Save & collapse tabs + restore 1 or all | Yes | Yes | — |
| Duplicate detection & **Lock** collections | Yes | Yes | — |
| Daily Top 3 + Pomodoro + **Focus Site Blocker** | Yes | — | — |
| Markdown notes (checklists & copyable code) | Yes | — | — |
| Learning Queue, streak & weekly insights | Yes | — | — |
| `Ctrl+K` unified search + default search engine | Yes | — | Search only |
| 100% local storage + JSON backup | Yes | Yes | Syncs to Google |

---

## Features

| Feature | What it does |
| --- | --- |
| **Context Spaces & Custom Spaces** | Separate **University**, **Work**, **Learning**, and **General** — or create custom spaces with your own accent color. Switch to **All** (`Alt+0`) anytime for a unified dashboard. |
| **Quick Bookmarks** | Per-space Speed Dial shortcuts for tools you open every day (LMS, GitHub, Figma, docs). |
| **Tab Manager (OneTab-style)** | Save & collapse unpinned tabs in the current window, drag-and-drop tabs between sessions, move sessions across spaces, inline rename, **Copy as Markdown**, real favicons, duplicate cleanup, stale badge (`30+ days`), and **Lock** collections. |
| **Daily Top 3 + Pomodoro & Blocker** | One priority each for University, Work, and Learning. Pairs with an alarm-backed Pomodoro timer, toolbar badge, desktop notifications, **Launch Mode** (opens locked sessions), and a lightweight **Focus Site Blocker**. |
| **Learning Queue & Markdown Notes** | Read/Watch Later inbox (`To Do` / `Learning` / `Done`), daily streak, **Weekly Insights**, and XSS-safe Markdown notes with interactive checklists and copyable code blocks (displayed in a 2×2 grid in **All** mode). |
| **Deadlines & Today's Schedule** | Countdown badges for upcoming deadlines plus a lightweight manual daily agenda. |
| **Web Search & Command Palette (`Ctrl+K`)** | Search bar following your browser's **default search engine** (`Enter` current tab, `Ctrl+Enter` new tab), plus `Ctrl+K` to search open tabs, saved tabs, Chrome bookmarks, learning queue, notes, web, or jump to any space. |
| **Popup & Context Menu** | Save open tabs or queue the active page from the toolbar icon, or right-click any page/link → **Simpan ke XYContext**. |
| **Onboarding & JSON Backup** | One-click sample data loader to explore (or capture screenshots), plus full JSON Export/Import backup. |
| **Bilingual & Adaptive Theme** | Indonesian and English UI toggle; System, Light, and Dark modes with smooth motion respecting `prefers-reduced-motion`. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Open Command Palette |
| `Alt+Shift+S` | *(Global)* Save & collapse all open tabs to the active space |
| `Alt+0` | Switch to **All Workspaces** (Unified mode) |
| `Alt+1` – `Alt+4` | Switch to **University**, **Work**, **Learning**, or **General** |
| `↑` / `↓` + `Enter` | Navigate & select in Command Palette |
| `Esc` | Close Command Palette or dialog |

---

## Install

### Chrome Web Store *(recommended)*
Once published, install **XYContext** directly from the Chrome Web Store. *(Listing details are tracked in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md).)*

### Load Unpacked (from source)
```bash
git clone https://github.com/xyukii/xycontext.git
cd xycontext
npm install
npm run build
```
1. Open `chrome://extensions/` in Google Chrome.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the `dist/` folder.
4. Open a new tab to launch **XYContext**.

---

## Development, QA & QC

```bash
npm test             # Run unit tests (Vitest)
npm run build        # Generate PNG icons, typecheck (tsc), and build MV3 dist/
npm run verify       # QC audit: MV3 manifest, PNG dimensions, description length & CSP
npm run test:e2e     # Run end-to-end QA tests (Playwright)
npm run screenshots  # Capture 1280×800 screenshots & 440×280 promo tile
npm run package      # Package clean release/xycontext-v1.5.0.zip
npm run qa           # Full pipeline: build → test → verify → test:e2e → package
```

<details>
<summary><b>Project Structure</b></summary>

```text
xycontext/
├── public/
│   ├── manifest.json            # Manifest V3 config
│   ├── theme-init.js            # CSP-safe color-scheme bootstrap
│   └── icons/                   # Generated PNG icons (16, 32, 48, 128 px)
├── scripts/
│   ├── generate-icons.mjs       # Zero-dependency PNG icon generator
│   ├── capture-screenshots.mjs  # Automated CWS screenshots & promo tile
│   ├── verify-extension.mjs     # MV3 & CSP QC gate
│   └── package-cws.mjs          # Clean ZIP packager
├── screenshots/                 # Store listing assets (1280×800 & 440×280)
├── src/
│   ├── background/              # MV3 service worker (alarms, contextMenus, commands, blocker)
│   ├── components/              # Dashboard UI & native <dialog> components
│   ├── core/                    # Pure domain logic (tabs, search, blocker, pomodoro, streak, storage, i18n, backup)
│   ├── dashboard/               # New Tab entry point
│   ├── focus-block/             # Calm Focus Site Blocker reminder page
│   ├── popup/                   # Toolbar Popup entry point
│   ├── styles/                  # Tailwind v4, light-dark() tokens & motion system
│   └── __tests__/               # Vitest unit tests
├── e2e/                         # Playwright E2E QA suite
├── plan.md                      # Future feature backlog (v1.6 – v2.0)
├── CHROMEWEBSTORE.md            # CWS listing copy & permission justifications
├── PRIVACY.md                   # Local-first privacy policy
└── LICENSE                      # Apache License 2.0
```

</details>

---

## Privacy & Permissions

XYContext is **100% local-first** — no backend servers, no analytics, no ads, and no `<all_urls>` host permissions.

| Permission | Why it is needed |
| --- | --- |
| `tabs` | Read open tab titles/URLs to save, deduplicate, restore, search, and show the Focus reminder during active Pomodoro Focus sessions. |
| `storage` | Store spaces, tab sessions, notes, goals, streaks, and preferences locally in your browser. |
| `bookmarks` | Include your browser bookmarks when searching in the `Ctrl+K` Command Palette. |
| `alarms` | Trigger Pomodoro timer completion reliably when the service worker suspends. |
| `notifications` | Display confirmation alerts when Pomodoro ends or when saving via context menu. |
| `contextMenus` | Add **Simpan ke XYContext** to the right-click menu on pages and links. |
| `search` | Send web search queries to your browser's configured default search engine. |

Read the full policy in [PRIVACY.md](PRIVACY.md).

---

## FAQ

<details>
<summary><b>Is my browsing data sent anywhere?</b></summary>
<br />
No. Everything is stored locally in <code>chrome.storage.local</code> inside your browser. Zero tracking, zero telemetry, and zero third-party requests.
</details>

<details>
<summary><b>What happens if I switch computers or uninstall Chrome?</b></summary>
<br />
Because data stays on your device, open <b>Settings → Export JSON</b> regularly to keep a backup. You can restore it anytime on another device with <b>Import JSON</b>.
</details>

<details>
<summary><b>Which search engine does the search bar use?</b></summary>
<br />
It uses whichever default search engine is set in your Chrome Settings (Google, DuckDuckGo, Bing, Brave, Ecosia, or custom) via the official <code>chrome.search</code> API.
</details>

<details>
<summary><b>Does deleting a Custom Space delete my saved tabs?</b></summary>
<br />
No. Any tab sessions, quick bookmarks, or learning queue items inside that custom space are safely reassigned to <b>General (Umum)</b>.
</details>

---

## Roadmap

Upcoming plans (auto-backup & bookmark import, widget layout toggles, optional `chrome.storage.sync`, and read-only Google Calendar sync) are tracked in [plan.md](plan.md).

---

## Contributing

Contributions are welcome!

1. **Bug reports & feature requests**: open an issue on [GitHub Issues](https://github.com/xyukii/xycontext/issues).
2. **Pull requests**: fork the repo, create a branch, keep changes focused, and make sure `npm run qa` passes before submitting.

---

## License

Licensed under the **Apache License 2.0** — Copyright 2026 **xyukii**. See [LICENSE](LICENSE) for details.
