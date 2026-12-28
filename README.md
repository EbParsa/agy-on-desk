# agy-on-desk

An unofficial **Google Antigravity** desktop mascot theme & ultra-fast hook for **[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk)** — works with **Antigravity App (2.0)** and **Antigravity CLI (`agy`)** on **Windows, macOS, and Linux**.

![Antigravity Mascot 16 core poses](docs/preview-poses-dark.png)

## One-Line Install

First make sure **[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk/releases)** is installed (on Windows: `winget install --id rullerzhou-afk.clawd-on-desk --exact --source winget`).

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/EbParsa/agy-on-desk/main/install.ps1 | iex
```

### macOS / Linux
```bash
curl -fsSL https://raw.githubusercontent.com/EbParsa/agy-on-desk/main/install.sh | sh
```

Then open **Clawd on Desk** → right-click → **Settings → Theme** → select **Antigravity Mascot**.

That's it! It automatically:
- Downloads and installs the **27-pose HD mascot theme** from the latest release
- Installs the **ultra-fast direct hook** (~5–22 ms instead of ~3.2s) if Node.js is available
- Enables **`Antigravity CLI`** (shared with Antigravity App 2.0 via `~/.gemini/config/hooks.json`)
- Turns on **edge pinning** (`miniMode`) and **fullscreen game auto-hide**

---

## Features

- **27 animated HD APNG poses** (`256×256` transparent, smooth Google mesh gradient, minimalist navy pill eyes & floating shadow)
- **Screen-edge sticking (`miniMode`)** — drag to the left or right screen edge for a cute peeking mini-companion
- **Full Cloudling-tier behavior** — sleep sequence (`yawning` → `dozing` → `collapsing` → `sleeping` → `waking`), working/juggling tiers (`working` → `juggling` → `building` / `conducting`), `reading` idle activity, `sweeping`, `carrying`, `roam`, and `drag` reaction
- **Ultra-fast fail-open hook** (`hooks/clawd-fast-hook.js`) — zero external dependencies, never hangs Antigravity
- **Fullscreen-safe defaults** — prevents pose changes from minimizing or stealing focus from fullscreen games

![Mini edge-peeking and extra activity poses](docs/preview-extras-dark.png)
*Preview of the 11 extra poses (the blue line represents the screen edge in mini mode; installed `mini-*.apng` assets peek outward cleanly on both sides).*

---

## Manual / Advanced Options

### Theme Only (No Terminal)
1. Download **`agy-mascot.zip`** from the **[latest release](https://github.com/EbParsa/agy-on-desk/releases/latest)**.
2. In Clawd on Desk, open **Settings → Theme → Import** and select `agy-mascot.zip`.
3. Enable **`Antigravity CLI`** under **Settings → AI Coding Tools**.

### Local Installer Flags
If you clone the repo and run `node install.js`:

| Flag | What it does |
| :--- | :--- |
| `node install.js` | Installs theme, fast hook, and safe defaults |
| `node install.js --no-hook` | Skips `~/.gemini/config/hooks.json` |
| `node install.js --no-prefs` | Skips `clawd-prefs.json` |
| `node install.js --uninstall` | Removes theme and `clawd` hook group |

Original `hooks.json` and `clawd-prefs.json` files are backed up as `.bak` before first edit.

## Troubleshooting

- **I don't see "Antigravity" in Clawd's agents list:** It's named **`Antigravity CLI`** — it handles **Antigravity App (2.0)** too.
- **Pose changes feel slow again:** Clicking *Reinstall/Repair* inside Clawd overwrites `hooks.json` with its slower wrapper. Just re-run the one-liner above.
- **Fullscreen games minimize on pose changes:** Re-run the installer (or turn OFF *Fullscreen Overlay* / *Flash Taskbar* and turn ON *Fullscreen Auto-Hide* in Clawd Settings).

## Releasing (Maintainers)

`.github/workflows/release.yml` automatically validates scripts/assets, packages `agy-mascot.zip`, and publishes a GitHub Release whenever a push to `main` introduces a new `"version"` in `agy-mascot/theme.json`.

## Disclaimer

This is an **unofficial community project** and is not affiliated with, sponsored by, or endorsed by Google. **Google Antigravity** and its logo are trademarks of Google LLC. Scripts and theme configuration are licensed under [MIT](LICENSE).
