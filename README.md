# TabZen — Smart Tab Grouper by [DigiRevLabs](https://digirevlabs.com)

> **Part of the [DigiRevLabs](https://digirevlabs.com) Open-Source Suite** — Explore more native apps, browser tools, and retro games at **[digirevlabs.com](https://digirevlabs.com)**.

A lightweight Manifest V3 Chrome extension by **DigiRevLabs** that groups messy tabs into color-coded Chrome Tab Groups, removes duplicates, and saves local tab sessions—with **zero accounts, zero API keys, and zero tracking**.

## Try It Locally in Chrome (30 seconds)
1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select this `tabzen/` folder
4. Pin **TabZen** in your toolbar and click **Smart Group Tabs**

## Package for Chrome Web Store
```bash
bash scripts/pack.sh 0.1.0
```
Upload `dist/tabzen-0.1.0.zip` to the Chrome Web Store Developer Dashboard (Non-Trader / Free).

## Permissions Used
- `tabs` — read open tab titles/URLs for local grouping, deduplication, and quick jump
- `tabGroups` — create, name, and color-code Chrome tab groups
- `storage` — save named tab sessions locally in `chrome.storage.local`

## License
MIT License — Copyright (c) 2026 [DigiRevLabs](https://digirevlabs.com).

