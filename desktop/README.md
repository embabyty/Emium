# Binkx Browse

A colourful, expressive web browser for **Windows** and **macOS 26 / 27**, built on Chromium (via Electron 45+).

## Install (one time)

### Windows
1. Install **Node.js LTS** from https://nodejs.org
2. Double-click **Build Installer.bat** — it builds `dist\Binkx-Setup.exe`
3. Run the setup wizard. Binkx gets a Start menu + desktop shortcut and its own icon.

### macOS (26 Tahoe / 27 Golden Gate, Intel or Apple Silicon)
1. Install **Node.js LTS** from https://nodejs.org (or `brew install node`)
2. Double-click **Build Installer.command** — it builds a universal `dist/Binkx-<version>-mac-universal.dmg`
3. Open the DMG and drag **Binkx Browse** to Applications. Launch it from there.

   The local build is unsigned: the first time, right-click the app → **Open** (or
   System Settings → Privacy & Security → **Open Anyway**). GitHub releases are
   signed/notarised automatically when Apple credentials are configured in the
   build environment.

Just want to try it without installing?
- Windows: double-click **Start Binkx Browse.bat**
- macOS: double-click **Start Binkx Browse.command**

## Updating (no npm needed)
Every new version is an **update to the same app**, never a new one.
- **Easiest:** open the new Binkx release link in the browser — when the update is
  found, Binkx offers **Update now** and installs it in place. Windows uses its
  silent NSIS installer; macOS uses Binkx's own in-app updater (no admin prompt).
- Or: Settings → Updates → **Install update from file…** and pick `Binkx-Update.zip`.
- Your tabs, bookmarks, history and settings are kept. Settings → Updates can also roll back.

## If something breaks
A red box shows the error on screen. `Ctrl+Shift+J` (Windows) / `⌘+Shift+J` (macOS)
opens dev tools for the browser's own UI.
Errors are also saved to:
- Windows: `%APPDATA%\Binkx Browse\binkx-log.txt`
- macOS: `~/Library/Application Support/Binkx Browse/binkx-log.txt`

## Shortcuts
`Ctrl` below is `⌘` on macOS.

Ctrl+T new tab · Ctrl+W close · Ctrl+Shift+T reopen · Ctrl+L address bar · Ctrl+Tab next tab ·
Ctrl+1-9 jump to tab · Ctrl+D bookmark · Ctrl+F find · Ctrl+H history · Ctrl+J downloads ·
Ctrl +/-/0 zoom · Alt+←/→ back/forward · F5 reload · F11 full screen · F12 dev tools

## Files
- `main.js` — window, popups, right-click menu, downloads, macOS app menu
- `ui/index.html`, `ui/style.css`, `ui/app.js` — everything you see
- `updater.js` — in-app updates from a Binkx source zip
- `mac-builder.config.js` — macOS DMG/ZIP packaging (signs when credentials exist)
- `assets/icon.icns` — macOS app icon; `assets/icon.ico` — Windows app icon
