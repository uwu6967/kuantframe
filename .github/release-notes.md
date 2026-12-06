Windows installers for **Kuantframe** v1.6.28.7 (Quantframe fork).

App/Cargo version is `1.6.28+7` (valid SemVer). Windows file version and this release tag are **1.6.28.7**.

### Download
- **NSIS** `.exe` installer (recommended): `Kuantframe_1.6.28+7_x64-setup.exe`
- **MSI** installer if you prefer: `Kuantframe_1.6.28+7_x64_en-US.msi`

Install, then open Kuantframe from the Start Menu / Desktop shortcut.

Windows SmartScreen may warn because the installer isn't signed. More info, then Run anyway, if you trust this repo.

### What's new
- Buttons and tabs are straight rectangles now. The diagonal cut corners are gone because they looked crooked.
- Alignment pass over every page, the Settings panes and the pop-ups at small, medium and large window sizes: controls in a row share one height, tables stay inside their panel, and dropdowns stay inside the window.
- Rank 0 items show "Rank 0" instead of just "Rank".
- The Trade Messages price pop-up shows real labels instead of raw translation keys.

Still here from 1.6.28.6: the black "Void Terminal" look, the left-side Settings menu, Trade Mode on the Live Scraper bar and the mod card on hover.

### Important
Do **not** run `src-tauri\target\debug\Kuantframe.exe` from a source checkout. That debug build expects Vite on localhost and shows a blank window / `localhost refused to connect`. Use this installer (or `pnpm run tauri:dev` when developing).

### Blank slate
This build ships **no personal data**: no login, stock/items, settings, or webhooks.
First launch creates empty defaults in `%LOCALAPPDATA%\dev.kuantframe`.

### Notes
- Separate from official Quantframe (`dev.kenya.quantframe`)
- Login/cache still use `https://api.quantframe.app`
- Windows SmartScreen may warn (unsigned) — More info → Run anyway if you trust the source
