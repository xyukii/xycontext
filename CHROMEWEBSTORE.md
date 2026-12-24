# Chrome Web Store Listing — XYContext

> Last Updated: 2026-12-24
> Store URL: https://chromewebstore.google.com/detail/xycontext/aldamlkfhlejmpeijfdnjobnfljjacma
> Extension ID: `aldamlkfhlejmpeijfdnjobnfljjacma`

## Store Listing

**Extension Name** [REQUIRED]
XYContext

**Short Description** [REQUIRED]
Dashboard lokal dengan Context Space (Kuliah, Kerja, Belajar), Tab Manager ala OneTab, Daily Focus, Pomodoro, dan Ctrl+K.

**Detailed Description** [REQUIRED]
XYContext turns your Chrome New Tab into a calm, distraction-free workspace tailored for juggling university classes, work, and self-learning.

Key features:
Context Spaces (Kuliah, Kerja, Belajar, Umum): Switch contexts in one click or with Alt+1–4 to keep your tabs, notes, and learning queue separated.
OneTab-style Tab Manager per Space: Save and collapse all unpinned tabs in the current window into a clean session list, restore one tab or all at once, detect and clean duplicate links automatically, and lock important collections.
Daily Top 3 Focus & Pomodoro Timer: Set one priority each for university, work, and skill learning, paired with a built-in Pomodoro timer and completion alerts.
Learning Queue, Quick Notes & Streak: Save articles and tutorials with status tracking (To Do, Learning, Done), jot down quick notes per space, and build a daily learning streak.
Deadlines & Today's Schedule: Track upcoming assignment or work deadlines with countdown badges alongside your daily agenda.
Unified Search & Command Palette (Ctrl+K): Quickly search open tabs, saved session tabs, browser bookmarks, learning queue items, quick notes, or jump between spaces.
Toolbar Quick Actions: Click the XYContext toolbar icon to save open tabs or add the current page to your Learning Queue from any webpage.
Bilingual & Theme Support: Switch between Bahasa Indonesia and English, with automatic System, Light, or Dark appearance.

How to use:
1. Open a new tab to launch your XYContext dashboard.
2. Choose your active Context Space (Kuliah, Kerja, Belajar, or Umum).
3. Save open browser tabs anytime via the dashboard button or toolbar popup.
4. Press Ctrl+K (or Cmd+K) anywhere on the dashboard to search and navigate quickly.

Privacy first:
All data stays 100% local in your browser. XYContext does not send your browsing history, tabs, or notes to any external server, and includes built-in JSON export/import backup.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Replaces the New Tab page with a local-first context workspace for managing saved tab sessions, daily focus, learning queues, notes, and deadlines.

**Primary Language** [REQUIRED]
Indonesian (with English UI toggle)

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `public/icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 | ✅ Ready | `screenshots/dashboard-kuliah-light.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 | ✅ Ready | `screenshots/command-palette-dark.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 | ✅ Ready | `screenshots/workspace-kerja-dark.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 | ✅ Ready | `screenshots/promo-small-440x280.png` |

### Screenshot Notes
- Screenshot 1: Show the Dashboard in Light Mode with populated Kuliah Tab Sessions, Daily Top 3, Learning Queue streak, and Deadlines.
- Screenshot 2: Show Dark Mode with the `Ctrl+K` Command Palette searching across open tabs, saved tabs, and bookmarks.
- Screenshot 3: Show the Kerja Space in Dark Mode with Quick Bookmarks, Launch Mode, Tab Sessions, and Weekly Insights.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `tabs` | permissions | Required to read open tab titles and URLs in the current window so users can save/collapse sessions like OneTab, deduplicate URLs, restore saved tabs, and search open tabs via Ctrl+K. |
| `storage` | permissions | Required to save the user's spaces, tab sessions, daily focus goals, Pomodoro state, learning queue, quick notes, deadlines, schedule, streak, and preferences locally on their device. |
| `bookmarks` | permissions | Required so the Ctrl+K Command Palette can include results from the user's existing browser bookmarks when they type a search query. |
| `alarms` | permissions | Required to fire the Pomodoro focus/break completion event reliably even when Chrome suspends the background worker. |
| `notifications` | permissions | Required to show a desktop notification when a user-started Pomodoro focus or break timer finishes or when saving a page via the right-click context menu. |
| `contextMenus` | permissions | Required to add the "Simpan ke XYContext" right-click menu so users can save any webpage or link directly to their Learning Queue or a Space tab session. |
| `search` | permissions | Required so the Dashboard web search bar and Command Palette "Search on the web" action delegate queries to the user's default search engine configured in Chrome settings. |

*No `host_permissions` (`<all_urls>`) are requested.*

## Privacy & Data Use

### Data Collection
**Does the extension collect user data?** No

XYContext operates 100% locally. No data is transmitted off-device, sold, or shared with any third party.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://github.com/xyukii/xycontext/blob/main/PRIVACY.md

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
xyukii

**Contact Email** [REQUIRED]
yukii@yukiisanctuary.my.id

**Support URL / Email** [RECOMMENDED]
https://github.com/xyukii/xycontext/issues

**Homepage URL** [RECOMMENDED]
https://github.com/xyukii/xycontext

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.5.0 | 2026-12-23 | Added Custom Spaces (create/delete workspaces with custom accent colors), lightweight Focus Site Blocker during active Pomodoro Focus sessions (with calm reminder page), feature plan.md, and Apache-2.0 LICENSE. | Draft |
| 1.4.0 | 2026-12-23 | Added Dashboard Web Search Bar and Command Palette web search action powered by Chrome's default search engine (`search` permission), supporting Enter (current tab) and Ctrl+Enter (new tab). | Draft |
| 1.3.0 | 2026-12-23 | Added Unified Workspace Mode ("Semua" / "All", shortcut Alt+0) to combine all 4 spaces (Quick Bookmarks, Tab Sessions, Learning Queue, and 2x2 Markdown Notes grid) with seamless toggle back to Split mode in header or Settings. | Draft |
| 1.2.0 | 2026-12-23 | Added Markdown Quick Notes (interactive checklists & copyable code blocks), Launch Mode per Space, Global Shortcut (Alt+Shift+S), Weekly Insights card, drag-and-drop tabs between sessions, move session across Spaces, stale tab age badge (30+ days), and automated CWS screenshot generator. | Draft |
| 1.1.0 | 2026-12-23 | Added Quick Bookmarks (Speed Dial) per Space, inline session rename, Copy as Markdown, real tab favicons, right-click Context Menu ("Simpan ke XYContext"), and Onboarding sample data loader for easy trial & screenshots. | Draft |
| 1.0.0 | 2026-12-22 | Initial release: 4 Context Spaces, OneTab-style Tab Manager, Daily Top 3 + Pomodoro, Learning Queue + Notes + Streak, Deadlines + Schedule, Ctrl+K Command Palette, ID/EN i18n, System/Light/Dark theme, JSON Export/Import backup. | Draft |
