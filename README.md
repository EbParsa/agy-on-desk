# agy-on-desk

An unofficial **Google Antigravity** desktop mascot theme & ultra-fast hook setup for **[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk)** — works seamlessly with **Antigravity App (2.0)** and **Antigravity CLI (`agy`)** on **Windows, macOS, and Linux**.

![Antigravity Mascot 16 core poses](docs/preview-poses-dark.png)

## Features

- **27 animated HD APNG poses** (`256×256` transparent, smooth Google mesh gradient with minimalist navy pill eyes & floating shadow)
- **Full Cloudling-tier behavior:**
  - **Screen-edge sticking (`miniMode`)** — drag the mascot to the left or right screen edge to snap into a cute peeking mini-companion (`mini-idle`, `mini-peek`, `mini-alert`, `mini-happy`, `mini-working`, `mini-enter`, `mini-crabwalk`, `mini-sleep`)
  - **Full sleep sequence** — `yawning` → `dozing` → `collapsing` → `sleeping` → `waking`
  - **Working & juggling tiers** — 1× `working` → 2× `juggling` → 3× `building` (plus `conducting`, `sweeping`, `carrying`)
  - **Idle variety & reactions** — floating `reading` book, sideways `roam` glide, surprised `drag` reaction, `happy` click reaction
- **Ultra-fast direct hook (`hooks/clawd-fast-hook.js`)** — bypasses slow Windows PowerShell wrappers and process-table scans, dropping pose switch latency from **~3,200 ms down to ~5–22 ms** (fail-open, zero dependencies)
- **Safe fullscreen defaults** — disables `fullscreenOverlay` & `flashTaskbarOnComplete` and enables `fullscreenAutoHide` so pose changes never minimize or kick you out of fullscreen games
- **Cross-platform one-command installer** (`install.js`) for Windows, macOS, and Linux with automatic backups and `--uninstall`

![Mini edge-peeking and extra activity poses](docs/preview-extras-dark.png)

## Prerequisites

1. **[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk)** installed (launch it once so it creates its prefs folder).
   - Windows (WinGet):
     ```powershell
     winget install --id rullerzhou-afk.clawd-on-desk --exact --source winget
     ```
2. **Node.js** (for running `install.js` and the fast hook).
3. **Google Antigravity** (App 2.0 or CLI `agy`).

## Quick Install

1. Close **Clawd on Desk** (so it doesn't overwrite prefs on exit).
2. Clone this repo and run the installer:
   ```bash
   git clone https://github.com/EbParsa/agy-on-desk.git
   cd agy-on-desk
   node install.js
   ```
3. Open **Clawd on Desk**, then right-click the pet (or tray icon) → **Settings → Theme** → select **Antigravity Mascot**.
4. Drag the pet to either screen edge to test peeking **mini mode**!

### Installer Flags

| Flag | What it does |
| :--- | :--- |
| `node install.js` | Installs theme, fast hook (`~/.gemini/config/hooks.json`), enables `antigravity-cli`, and sets safe fullscreen/edge defaults |
| `node install.js --no-hook` | Installs theme + prefs only (leaves `~/.gemini/config/hooks.json` untouched) |
| `node install.js --no-prefs` | Installs theme + fast hook only (leaves `clawd-prefs.json` untouched) |
| `node install.js --uninstall` | Removes the `agy-mascot` theme and deletes the `clawd` group from `hooks.json` |

## Manual Install (Theme Only)

1. Download **`agy-mascot.zip`** from the latest GitHub Release.
2. In Clawd on Desk, open **Settings → Theme → Import** and select `agy-mascot.zip`.
3. Enable **Antigravity CLI** under **Settings → AI Coding Tools** (it writes to `~/.gemini/config/hooks.json`, which Antigravity App 2.0 reads globally).

## How It Works with Antigravity App (2.0)

Both **Antigravity App (2.0)** and **Antigravity CLI (`agy`)** read global lifecycle hooks from `~/.gemini/config/hooks.json`.

- Clawd registers its integration under the name **`Antigravity CLI`** (`id: "antigravity-cli"`).
- `install.js` wires `hooks/clawd-fast-hook.js` directly into `PreInvocation`, `PostToolUse` (`*`), `PostInvocation`, and `Stop` (leaving `PreToolUse` untouched so Antigravity's native permissions always work cleanly).
- Every hook call fails open with a strict timeout, so Antigravity is never blocked even if Clawd on Desk is closed.

> **Tip:** If you ever click **Reinstall/Repair** for Antigravity inside Clawd's Settings, Clawd will overwrite `hooks.json` with its slower default wrapper. Just re-run `node install.js` to restore the fast hook.

## Uninstall

```bash
node install.js --uninstall
```

Backups of your original `hooks.json` and `clawd-prefs.json` are saved with a `.bak` extension before first modification.

## Releasing (Maintainers)

GitHub Actions (`.github/workflows/release.yml`) automatically validates scripts/assets, packages `agy-mascot.zip`, and creates a GitHub Release whenever a push to `main` introduces a new `"version"` in `agy-mascot/theme.json`.

To cut a new release:
1. Bump `"version"` in `agy-mascot/theme.json` (e.g., `1.0.0` → `1.1.0`).
2. Commit and push to `main`.

## Disclaimer

This is an **unofficial community project** and is not affiliated with, sponsored by, or endorsed by Google. **Google Antigravity** and its logo are trademarks of Google LLC. Scripts and theme configuration are licensed under [MIT](LICENSE).
