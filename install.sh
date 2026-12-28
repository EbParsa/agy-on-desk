#!/usr/bin/env sh
# agy-on-desk one-line installer for macOS and Linux
# Usage: curl -fsSL https://raw.githubusercontent.com/EbParsa/agy-on-desk/main/install.sh | sh

set -eu

REPO_RAW="https://raw.githubusercontent.com/EbParsa/agy-on-desk/main"
RELEASE_ZIP="https://github.com/EbParsa/agy-on-desk/releases/latest/download/agy-mascot.zip"

OS="$(uname -s)"
if [ "$OS" = "Darwin" ]; then
  CLAWD_DIR="$HOME/Library/Application Support/clawd-on-desk"
else
  CLAWD_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/clawd-on-desk"
fi

THEMES_DIR="$CLAWD_DIR/themes"
THEME_DST="$THEMES_DIR/agy-mascot"
GEMINI_DIR="$HOME/.gemini/config"
HOOK_DST="$GEMINI_DIR/clawd-fast-hook.js"
HOOKS_JSON="$GEMINI_DIR/hooks.json"

echo ""
echo "Installing agy-on-desk..."

# 1. Download and extract theme from latest GitHub Release
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
TMP_ZIP="$TMP_DIR/agy-mascot.zip"

echo "[1/3] Downloading Antigravity Mascot theme..."
curl -fsSL "$RELEASE_ZIP" -o "$TMP_ZIP"
mkdir -p "$THEMES_DIR"
rm -rf "$THEME_DST"
unzip -qo "$TMP_ZIP" -d "$THEMES_DIR"
echo "      Installed -> $THEME_DST"

# 2. Install ultra-fast direct Node hook + update prefs (if Node.js is installed)
if command -v node >/dev/null 2>&1; then
  echo "[2/3] Installing ultra-fast Antigravity hook..."
  mkdir -p "$GEMINI_DIR"
  curl -fsSL "$REPO_RAW/hooks/clawd-fast-hook.js" -o "$HOOK_DST"
  chmod +x "$HOOK_DST"

  CLAWD_DIR="$CLAWD_DIR" HOOK_DST="$HOOK_DST" HOOKS_JSON="$HOOKS_JSON" node -e '
    const fs = require("fs");
    const path = require("path");
    const hooksPath = process.env.HOOKS_JSON;
    const hookDst = process.env.HOOK_DST;
    const clawdDir = process.env.CLAWD_DIR;
    const prefsPath = path.join(clawdDir, "clawd-prefs.json");
    const backupOnce = (p) => { if (fs.existsSync(p) && !fs.existsSync(p + ".bak")) fs.copyFileSync(p, p + ".bak"); };
    const readJson = (p) => fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
    const writeJson = (p, d) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(d, null, 2) + "\n", "utf8"); };

    backupOnce(hooksPath);
    const hooks = readJson(hooksPath);
    const q = (v) => "\"" + v.replace(/"/g, "\\\"") + "\"";
    const mk = (ev) => `${q(process.execPath)} ${q(hookDst)} ${ev}`;
    hooks.clawd = {
      PreInvocation: [{ type: "command", command: mk("PreInvocation"), timeout: 5 }],
      PostToolUse: [{ matcher: "*", hooks: [{ type: "command", command: mk("PostToolUse"), timeout: 5 }] }],
      PostInvocation: [{ type: "command", command: mk("PostInvocation"), timeout: 5 }],
      Stop: [{ type: "command", command: mk("Stop"), timeout: 5 }],
    };
    writeJson(hooksPath, hooks);
    console.log("      Hook ready -> " + hooksPath);

    if (fs.existsSync(prefsPath)) {
      backupOnce(prefsPath);
      const prefs = readJson(prefsPath);
      if (!prefs.agents || typeof prefs.agents !== "object") prefs.agents = {};
      prefs.agents["antigravity-cli"] = { ...(prefs.agents["antigravity-cli"] || {}), integrationInstalled: true, enabled: true, permissionsEnabled: false };
      prefs.fullscreenOverlay = false;
      prefs.fullscreenAutoHide = true;
      prefs.flashTaskbarOnComplete = false;
      prefs.allowEdgePinning = true;
      prefs.disableMiniMode = false;
      prefs.idleActivities = true;
      writeJson(prefsPath, prefs);
      console.log("[3/3] Updated Clawd preferences -> " + prefsPath);
    } else {
      console.log("[3/3] Clawd prefs not found yet - open Clawd once, then re-run to auto-configure.");
    }
  '
else
  echo "[2/3] Node.js not found - skipped fast hook (you can enable 'Antigravity CLI' inside Clawd Settings)."
fi

echo ""
echo "Done! Restart Clawd on Desk -> Settings -> Theme -> 'Antigravity Mascot'."
echo "Drag it to either screen edge to test peeking mini mode!"
echo ""
