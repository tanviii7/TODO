# TODO — your task tracker<3

An offline-first, cross-platform desktop planner with **Daily, Weekly, and Monthly** lists, a status-colored **Calendar**, **History**, aesthetic **Themes & Doodles**, and a live-synced **Interactive Desktop Sticky Note / Diary Widget** that stays behind normal windows on your wallpaper.

## Features
- **100% Offline**: No sign-in or accounts; all data is stored locally in your OS user-data folder (`petalnote-data.json`).
- **Separate Daily / Weekly / Monthly Tabs**: Add, edit, filter, check off, and remove tasks per period.
- **Checkboxes + Colored Status Signs**: Toggle Done/Not Done with checkboxes, and track status with combined color & sign badges (`○ Pending`, `◔ Started`, `◐ In Progress`, `✓ Done`).
- **Calendar & History**: Calendar days display colored status markers and jump straight to that day's list on click; History lets you search and browse past periods.
- **Interactive Desktop Sticky Note / Diary Widget**: Appears on your desktop behind normal windows; lets you pick which list (`Daily`, `Weekly`, or `Monthly`) to show, mark tasks, cycle status, add tasks, and remove tasks—synced live with the main app.
- **Aesthetic Customization**: Pastel palettes (*Lavender Mist*, *Matcha & Oat*, *Cozy Mocha*, *Pastel Garden*), main app themes, sticky note / diary page widget themes, and doodle stickers.

## Running Locally
```bash
npm install
npm run launch
```
`npm run launch` starts **TODO** detached in the background so closing your terminal keeps the app and desktop sticky-note widget running. You can also double-click `Launch-TODO.vbs` (no terminal window) or run `npm run shortcut` to place a **TODO** icon on your Desktop.

## Development & Tests
```bash
npm test
npm run dev
```

## Packaging & Sharing via GitHub Releases
Local packaging:
```bash
npm run package:win
npm run package:mac
npm run package:linux
```

Automated cross-platform releases (Windows, macOS, Linux) are configured in `.github/workflows/release.yml`:
1. Push your repository to GitHub (`main` branch).
2. Create and push a version tag, e.g.:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
3. GitHub Actions builds the Windows `.exe`/`.zip`, macOS `.dmg`, and Linux `.AppImage` and attaches them to a new **GitHub Release** you can share via link.
4. *(Optional)* Add `CSC_LINK` / `CSC_KEY_PASSWORD` repository secrets (and Apple notarization secrets) and remove `"signAndEditExecutable": false` in `package.json` when you add a code-signing certificate.
