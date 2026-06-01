# FocusDeck

FocusDeck is a minimal desktop music control widget for focused work sessions. Its product principle is: **one preset, one click, no browsing**.

The app does not download media, block ads, bypass YouTube restrictions, or add a separate authentication system. It opens the user's own YouTube Music web session locally in Electron and provides a compact control UI.

## Problem

Starting focus music often means opening YouTube Music, seeing recommendations, and browsing before work begins. That small detour can break attention before the session starts.

## Solution

FocusDeck lets the user save one YouTube Music **Preset URL**. Clicking **Start Focus** loads that preset in a background Electron player window and shows a tiny always-on-top widget with only essential controls.

The compact widget intentionally has no search box, recommendation feed, or browsing UI.

## Architecture

- **Electron main process**: app lifecycle, BrowserWindow management, tray menu, config storage, IPC handlers.
- **Preload script**: exposes a narrow typed API through `contextBridge`.
- **React renderer**: setup view, settings view, and compact widget.
- **Local JSON storage**: saves the Preset URL and widget position.
- **Player controller**: loads the preset and injects best-effort playback commands.
- **YouTube Music adapter**: centralizes URL normalization and DOM selectors.

Key files:

- `src/main/main.ts`
- `src/main/windows.ts`
- `src/main/store.ts`
- `src/main/playerController.ts`
- `src/main/youtubeMusicAdapter.ts`
- `src/preload/preload.ts`
- `src/renderer/App.tsx`

## Why No YouTube Music API

FocusDeck does not use the YouTube Data API, `ytmusicapi`, downloaders, scraping services, or a backend account system. The MVP only opens YouTube Music locally in Electron and sends lightweight UI commands to the user's own web session.

This keeps the product boundary clear:

- No media downloading
- No ad blocking
- No private API dependency
- No server-side user account handling
- No bypassing YouTube restrictions

## MVP Features

- Electron + React + TypeScript + Vite desktop app.
- Save one YouTube Music Preset URL.
- Preset URL normalization for playlist, watch, short, and browse URLs.
- Local JSON config storage.
- Start Focus button.
- Hidden/background YouTube Music player window.
- Compact always-on-top widget.
- Play/pause and next controls.
- Best-effort current track and artist display.
- Open player button for login/debug.
- Settings screen for changing the Preset URL.
- Saved/restored widget position.
- Tray menu to reopen or quit the app.
- Windows portable executable packaging.

## Known Limitations

- YouTube Music must be playable in the embedded Electron browser session.
- Browser login cookies from Chrome/Edge are not shared with Electron; users may need to log in once inside the player window.
- Playback controls and metadata are best-effort because YouTube Music DOM can change.
- Browser autoplay policy may still require one manual in-player interaction in some sessions.
- Missing metadata falls back to `Unknown track` and `Unknown artist`.
- The Windows build is unsigned and may show a first-run warning.
- The packaged app currently uses the default Electron app icon.

## How To Run

```bash
npm install
npm run dev
```

## How To Check

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

## How To Package

Create a portable Windows executable:

```bash
npm run package:win
```

Close any running FocusDeck executable before packaging. On Windows, `electron-builder` can wait indefinitely if the previous `release/FocusDeck-0.1.0-portable.exe` is locked by a running app instance or antivirus scan.

Output:

```text
release/FocusDeck-0.1.0-portable.exe
```

This is a portable app, not an installer.

## Manual Test Checklist

Use this checklist before publishing an MVP build:

- App launches with `npm run dev`.
- First launch shows the setup screen.
- UI consistently says `Preset URL`.
- UI emphasizes `one preset, one click, no browsing`.
- There is no search box, recommendation feed, or browsing UI in the compact widget.
- Missing Preset URL does not crash the app.
- Invalid Preset URL shows a controlled error.
- These URLs save successfully:
  - `https://music.youtube.com/playlist?list=PL123`
  - `https://www.youtube.com/playlist?list=PL123`
  - `https://music.youtube.com/watch?v=VIDEO123`
  - `https://www.youtube.com/watch?v=VIDEO123`
  - `https://youtu.be/VIDEO123`
  - `https://music.youtube.com/browse/MPREb_EXAMPLE`
- Premium/login pages such as `https://www.youtube.com/musicpremium` are rejected as presets.
- `Open YouTube Music Login` opens the player window.
- YouTube redirects during login do not crash the app.
- `Start Focus` loads the saved Preset URL and shows the compact widget.
- Play/pause and next do not crash when YouTube Music selectors are unavailable.
- Missing track metadata shows fallback text.
- Closing the main window hides the app instead of force-quitting.
- Tray icon can reopen FocusDeck.
- Widget `-` button hides the widget and returns to the main window.
- `npm run package:win` creates `release/FocusDeck-0.1.0-portable.exe`.

## Automated Tests

Vitest covers `normalizeYoutubePresetUrl` and `isAllowedYoutubePresetUrl`.

Covered cases:

- YouTube Music playlist URLs
- YouTube playlist URLs
- YouTube Music watch URLs
- YouTube watch URLs
- `youtu.be` short URLs
- YouTube Music browse URLs
- Invalid URL strings
- Non-HTTPS URLs
- Unsupported hosts
- Premium/login pages
- YouTube URLs without usable preset data

Run:

```bash
npm run test
```

## Roadmap

- Add a proper app icon.
- Add signed Windows builds.
- Add installer packaging alongside portable packaging.
- Improve playback state and metadata resilience.
- Add IPC/config tests.
- Keep the core workflow narrow: one preset, one click, no browsing.
