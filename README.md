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
*Preview of the 11 extra poses (the blue line represents the screen edge in mini mode; installed `mini-*.apng` assets are oriented to peek outward cleanly on both sides).*

## Prerequisites

1. **[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk)** installed — **launch it once and close it** so its settings folder is created.
   - **Windows (WinGet):**
     ```powershell
     winget install --id rullerzhou-afk.clawd-on-desk --exact --source winget
     ```
   - **macOS / Linux:** Download the latest release from [Clawd on Desk Releases](https://github.com/rullerzhou-afk/clawd-on-desk/releases).
2. **Google Antigravity** (App 2.0 or CLI `agy`).
3. **Node.js** *(only needed for Option A / the fast hook)*.

## Install

### Option A — Full Kit *(Recommended: theme + fast hook + safe defaults)*

1. Make sure **Clawd on Desk is closed** (otherwise it may overwrite `clawd-prefs.json` when you quit it).
2. Clone the repo and run the installer:
   ```bash
   git clone https://github.com/EbParsa/agy-on-desk.git
   cd agy-on-desk
   node install.js
   ```
3. Open **Clawd on Desk**, then right-click the pet (or tray icon) → **Settings → Theme** → select **Antigravity Mascot**.
4. Drag the pet to the left or right screen edge to test peeking **mini mode**!

### Option B — Theme Only *(Easiest, no terminal needed)*

1. Download **`agy-mascot.zip`** from the **[latest GitHub Release](https://github.com/EbParsa/agy-on-desk/releases/latest)**.
2. Open **Clawd on Desk** → **Settings → Theme → Import** and select `agy-mascot.zip`.
3. Open **Settings → AI Coding Tools** and enable **`Antigravity CLI`** *(works for Antigravity App 2.0 too)*.

### Installer Flags

| Flag | What it does |
| :--- | :--- |
| `node install.js` | Installs theme, fast hook (`~/.gemini/config/hooks.json`), enables `antigravity-cli`, and sets safe fullscreen/edge defaults |
| `node install.js --no-hook` | Installs theme + prefs only (leaves `~/.gemini/config/hooks.json` untouched) |
| `node install.js --no-prefs` | Installs theme + fast hook only (leaves `clawd-prefs.json` untouched) |
| `node install.js --uninstall` | Removes the `agy-mascot` theme and deletes the `clawd` group from `hooks.json` |

## How It Works with Antigravity App (2.0)

Both **Antigravity App (2.0)** and **Antigravity CLI (`agy`)** read global lifecycle hooks from `~/.gemini/config/hooks.json`.

- In Clawd's UI, this integration is listed as **`Antigravity CLI`** (`id: "antigravity-cli"`).
- `install.js` wires `hooks/clawd-fast-hook.js` directly into `PreInvocation`, `PostToolUse` (`*`), `PostInvocation`, and `Stop` (leaving `PreToolUse` untouched so Antigravity's native permissions always work cleanly).
- Every hook call fails open with a strict timeout, so Antigravity is never blocked even if Clawd on Desk is closed.

## Troubleshooting

- **I don't see "Antigravity" in Clawd's agents list:** Look for **`Antigravity CLI`** under **Settings → AI Coding Tools** — it handles Antigravity App (2.0) too.
- **Pet isn't reacting:** Confirm **Antigravity CLI** is enabled in Clawd's settings, then restart Clawd on Desk.
- **Pose changes feel slow again:** If you clicked **Reinstall/Repair** inside Clawd's Settings, it overwrites `hooks.json` with its slower default wrapper. Re-run `node install.js` to restore the fast hook.
- **Pet doesn't stick to screen edges:** Enable **Edge Pinning** in Clawd's Settings (or re-run `node install.js` while Clawd is closed).
- **Fullscreen games minimize on pose changes:** Turn **OFF** *Fullscreen Overlay* and *Flash Taskbar on Complete*, and turn **ON** *Fullscreen Auto-Hide* in Clawd's Settings.

## Uninstall

```bash
node install.js --uninstall
```

Original `hooks.json` and `clawd-prefs.json` files are backed up with a `.bak` extension before first modification.

## Releasing (Maintainers)

GitHub Actions (`.github/workflows/release.yml`) automatically validates scripts/assets, packages `agy-mascot.zip`, and publishes a GitHub Release with release notes whenever a push to `main` introduces a new `"version"` in `agy-mascot/theme.json`.

To cut a new release:
1. Bump `"version"` in `agy-mascot/theme.json` (e.g., `1.0.0` → `1.1.0`).
2. Commit and push to `main`.

## Disclaimer

This is an **unofficial community project** and is not affiliated with, sponsored by, or endorsed by Google. **Google Antigravity** and its logo are trademarks of Google LLC. Scripts and theme configuration are licensed under [MIT](LICENSE).
