#!/usr/bin/env node
/**
 * agy-on-desk — Cross-platform installer for Windows, macOS, and Linux.
 * Zero dependencies. Safe, atomic JSON writes with backups.
 *
 * Usage:
 *   node install.js              Install theme, fast hook, and safe defaults
 *   node install.js --no-hook    Skip installing ~/.gemini/config/hooks.json
 *   node install.js --no-prefs   Skip modifying Clawd on Desk preferences
 *   node install.js --uninstall  Remove theme and clawd hook entry
 */

const fs = require("fs");
const os = require("os");
const path = require("path");

const args = new Set(process.argv.slice(2));
const UNINSTALL = args.has("--uninstall");
const NO_HOOK = args.has("--no-hook");
const NO_PREFS = args.has("--no-prefs");

const REPO_ROOT = __dirname;
const THEME_SRC = path.join(REPO_ROOT, "agy-mascot");
const HOOK_SRC = path.join(REPO_ROOT, "hooks", "clawd-fast-hook.js");
const THEME_ID = "agy-mascot";

function getClawdDataDir() {
  const home = os.homedir();
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(home, "AppData", "Roaming"), "clawd-on-desk");
  }
  if (process.platform === "darwin") {
    return path.join(home, "Library", "Application Support", "clawd-on-desk");
  }
  return path.join(process.env.XDG_CONFIG_HOME || path.join(home, ".config"), "clawd-on-desk");
}

function getGeminiConfigDir() {
  return path.join(os.homedir(), ".gemini", "config");
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    if (err && err.code === "ENOENT") return null;
    throw new Error(`Failed to parse JSON at ${filePath}: ${err.message}`);
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, filePath);
}

function backupOnce(filePath) {
  const bak = `${filePath}.bak`;
  if (fs.existsSync(filePath) && !fs.existsSync(bak)) {
    fs.copyFileSync(filePath, bak);
    return bak;
  }
  return null;
}

function copyDirRecursive(src, dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function quoteCmdArg(value) {
  const normalized = String(value).replace(/\\/g, "/");
  return `"${normalized.replace(/"/g, '\\"')}"`;
}

function installTheme(clawdDataDir) {
  const dst = path.join(clawdDataDir, "themes", THEME_ID);
  if (!fs.existsSync(path.join(THEME_SRC, "theme.json"))) {
    throw new Error(`Missing theme source at ${THEME_SRC}`);
  }
  copyDirRecursive(THEME_SRC, dst);
  console.log(`[ok] Installed theme -> ${dst}`);
}

function uninstallTheme(clawdDataDir) {
  const dst = path.join(clawdDataDir, "themes", THEME_ID);
  if (fs.existsSync(dst)) {
    fs.rmSync(dst, { recursive: true, force: true });
    console.log(`[ok] Removed theme -> ${dst}`);
  } else {
    console.log(`[skip] Theme not installed at ${dst}`);
  }
}

function installHook(geminiConfigDir) {
  const dstHook = path.join(geminiConfigDir, "clawd-fast-hook.js");
  const hooksJsonPath = path.join(geminiConfigDir, "hooks.json");

  fs.mkdirSync(geminiConfigDir, { recursive: true });
  fs.copyFileSync(HOOK_SRC, dstHook);
  try {
    if (process.platform !== "win32") fs.chmodSync(dstHook, 0o755);
  } catch {}
  console.log(`[ok] Installed fast hook -> ${dstHook}`);

  const existing = readJsonSafe(hooksJsonPath) || {};
  const bak = backupOnce(hooksJsonPath);
  if (bak) console.log(`[ok] Backed up existing hooks.json -> ${bak}`);

  const nodeBin = quoteCmdArg(process.execPath);
  const hookArg = quoteCmdArg(dstHook);
  const makeCmd = (event) => `${nodeBin} ${hookArg} ${event}`;

  existing.clawd = {
    PreInvocation: [{ type: "command", command: makeCmd("PreInvocation"), timeout: 5 }],
    PostToolUse: [{ matcher: "*", hooks: [{ type: "command", command: makeCmd("PostToolUse"), timeout: 5 }] }],
    PostInvocation: [{ type: "command", command: makeCmd("PostInvocation"), timeout: 5 }],
    Stop: [{ type: "command", command: makeCmd("Stop"), timeout: 5 }],
  };

  writeJsonAtomic(hooksJsonPath, existing);
  console.log(`[ok] Registered fast Clawd hook group -> ${hooksJsonPath}`);
}

function uninstallHook(geminiConfigDir) {
  const dstHook = path.join(geminiConfigDir, "clawd-fast-hook.js");
  const hooksJsonPath = path.join(geminiConfigDir, "hooks.json");

  if (fs.existsSync(hooksJsonPath)) {
    const existing = readJsonSafe(hooksJsonPath) || {};
    if (existing.clawd) {
      backupOnce(hooksJsonPath);
      delete existing.clawd;
      writeJsonAtomic(hooksJsonPath, existing);
      console.log(`[ok] Removed clawd group from ${hooksJsonPath}`);
    } else {
      console.log(`[skip] No clawd hook group in ${hooksJsonPath}`);
    }
  }
  if (fs.existsSync(dstHook)) {
    fs.unlinkSync(dstHook);
    console.log(`[ok] Removed ${dstHook}`);
  }
}

function updatePrefs(clawdDataDir) {
  const prefsPath = path.join(clawdDataDir, "clawd-prefs.json");
  if (!fs.existsSync(prefsPath)) {
    console.log(`[skip] Clawd prefs not found yet (${prefsPath}). Launch Clawd on Desk once, then re-run this installer to enable antigravity-cli and safe defaults.`);
    return;
  }

  const prefs = readJsonSafe(prefsPath) || {};
  const bak = backupOnce(prefsPath);
  if (bak) console.log(`[ok] Backed up existing clawd-prefs.json -> ${bak}`);

  if (!prefs.agents || typeof prefs.agents !== "object") prefs.agents = {};
  const prevAgy = prefs.agents["antigravity-cli"] || {};
  prefs.agents["antigravity-cli"] = {
    ...prevAgy,
    integrationInstalled: true,
    enabled: true,
    permissionsEnabled: false,
  };

  // Safe defaults that prevent fullscreen game focus-stealing & enable edge sticking
  if (prefs.fullscreenOverlay === undefined || prefs.fullscreenOverlay === true) prefs.fullscreenOverlay = false;
  if (prefs.fullscreenAutoHide === undefined || prefs.fullscreenAutoHide === false) prefs.fullscreenAutoHide = true;
  if (prefs.flashTaskbarOnComplete === undefined || prefs.flashTaskbarOnComplete === true) prefs.flashTaskbarOnComplete = false;
  if (prefs.allowEdgePinning === undefined) prefs.allowEdgePinning = true;
  if (prefs.disableMiniMode === undefined) prefs.disableMiniMode = false;
  if (prefs.idleActivities === undefined) prefs.idleActivities = true;

  writeJsonAtomic(prefsPath, prefs);
  console.log(`[ok] Updated Clawd prefs -> ${prefsPath}`);
  console.log("     (enabled antigravity-cli, fullscreen auto-hide, edge pinning, idle activities)");
}

function main() {
  const clawdDataDir = getClawdDataDir();
  const geminiConfigDir = getGeminiConfigDir();

  console.log(`agy-on-desk (${process.platform})`);
  console.log("--------------------------------");

  if (UNINSTALL) {
    uninstallTheme(clawdDataDir);
    if (!NO_HOOK) uninstallHook(geminiConfigDir);
    console.log("\nDone! Restart Clawd on Desk if it is running.");
    return;
  }

  installTheme(clawdDataDir);
  if (!NO_HOOK) installHook(geminiConfigDir);
  if (!NO_PREFS) updatePrefs(clawdDataDir);

  console.log("\nDone! Next steps:");
  console.log("  1. Restart Clawd on Desk (or open it if not running).");
  console.log("  2. Right-click the pet -> Settings -> Theme -> select 'Antigravity Mascot'.");
  console.log("  3. Drag the pet to the left or right screen edge to test peeking mini mode.");
  console.log("  4. Note: if Clawd was already open while installing, close & reopen it so prefs stay saved.");
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
