## Changes

- ✨ The whole app has a new look, "Void Terminal": true black with thin gold lines, cut-corner buttons and monospace numbers. Every page and pop-up is restyled.
- ✨ Settings uses a left-side menu with section cards instead of top tabs.
- ✨ **Kuantframe Black** is the default theme. If you were on the old default you are moved to it once. A theme you picked yourself is left alone, and Default and Catppuccin Mocha are still under Appearance → Theme.
- ✨ Live Scraper: one control bar with a status light, the current step, colour-coded Trade Mode toggles and Start/Stop. Each tab has its own accent colour.
- ✨ Hovering an item name in the Live Scraper tables shows it as a mod-style card with the in-game art, rarity frame, stat text, rank and trade tax. Rivens show the riven card.

## Dev Notes

- The mod card loads stat text from `api.warframe.market/v2/item/*` through the Tauri HTTP plugin. That is the only address the plugin is allowed to reach.
- Shared design tokens live in `src/kuantframe.css`.
- App version is `1.6.28+6`. Release tag is `v1.6.28.6`. Windows file version is 1.6.28.6.
