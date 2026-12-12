# Binkx Browse

A colourful, expressive web browser for Windows, built on Chromium (via Electron).

## Install (one time)
1. Install **Node.js LTS** from https://nodejs.org
2. Double-click **Build Installer.bat** — it builds `dist\Binkx-Browse-Setup-<version>.exe`
3. Run the setup wizard. Binkx gets a Start menu + desktop shortcut and its own icon.

(Just want to try it without installing? Double-click **Start Binkx Browse.bat**.)

## Updating (no npm needed)
Every new version is an **update to the same app**, never a new one.
- **Easiest:** open the new Binkx zip link from Claude *inside Binkx* — when it finishes downloading,
  Binkx asks "Binkx Browse x.y.z is ready" → **Install & restart**.
- Or: Settings → Updates → **Install update from file…** and pick the zip.
- Your tabs, bookmarks, history and settings are kept. Settings → Updates can also roll back.

## If something breaks
A red box shows the error on screen. Ctrl+Shift+J opens dev tools for the browser's own UI.
Errors are also saved to `%APPDATA%\Binkx Browse\binkx-log.txt`.

## Shortcuts
Ctrl+T new tab · Ctrl+W close · Ctrl+Shift+T reopen · Ctrl+L address bar · Ctrl+Tab next tab ·
Ctrl+1-9 jump to tab · Ctrl+D bookmark · Ctrl+F find · Ctrl+H history · Ctrl+J downloads ·
Ctrl +/-/0 zoom · Alt+←/→ back/forward · F5 reload · F11 full screen · F12 dev tools

## Files
- `main.js` — window, popups, right-click menu, downloads
- `ui/index.html`, `ui/style.css`, `ui/app.js` — everything you see
