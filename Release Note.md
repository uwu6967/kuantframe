## Fixes

- 🛠️ Stock Mode set to Item could leave "Riven Cooldown" under the Live Scraper button when there was nothing to update. An empty pass now says so, and starting or stopping clears the old line. Same report as upstream issue #133.

## Skipped from Quantframe 1.6.31

- The riven price model is in that release with loading turned off, so I left it out.
- Mantine 9.7.1 and the interval-button CSS cleanup don't change how the app behaves.
- Tom-Hartmann's trade fix (PR #132) was already in 1.6.28.3. Upstream merged it on 19 Oct 2026.

## Dev Notes

- App version is `1.6.28+4`. Release tag is `v1.6.28.4`. Windows file version is 1.6.28.4.
