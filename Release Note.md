## Fixes

- 🛠️ Turning Buy off in Trade Mode left your buy orders up whenever Wish List was on. Buy orders are now deleted unless the item is on your wish list. Turning Sell off deletes sell orders whatever else is on. This needs Delete conflicting orders or Auto delete ticked.
- 🛠️ A trade that delivered more items than the buy order asked for crashed trade processing and the purchase never reached your history. From upstream #140.
- 🛠️ Picking Portuguese (Brazil) did nothing because the language file was missing. From upstream #139.
- 🛠️ The login form says "Email is required" and "Password is required", keeps a fixed width, and the window can't shrink below 1024 × 680. From xzybus, upstream PR #134 and PR #136.

## Changes

- ✨ Trade Mode now sits next to the Start button on the Live Scraper page and saves as soon as you change it. It's no longer in Settings.
- ✨ Riven price model from Quantframe 1.6.31, switched back on upstream on 3 Nov 2026. Turn on **Use Price Prediction** under Live Trading → Riven. WF Inventory riven cards get a price button too.

## Skipped from upstream

- Linux AppImage CLI bump. Releases here are Windows only.
- Syndicate tab switch. Still unreleased upstream.
- Mantine 9.7.1 and the interval-button CSS cleanup from 1.6.31.

## Dev Notes

- App version is `1.6.28+5`. Release tag is `v1.6.28.5`. Windows file version is 1.6.28.5.
