#!/usr/bin/env node
// Ultra-fast fail-open Antigravity -> Clawd on Desk hook adapter.
// Works on Windows, macOS, and Linux with zero external dependencies.
// Replaces slow shell wrappers and process-table scans so pose transitions
// hit Clawd's local HTTP server (~127.0.0.1:23333) in milliseconds.

const http = require("http");

const PORTS = [23333, 23334, 23335, 23336, 23337];

const EVENT_MAP = {
  PreInvocation: { state: "thinking", event: "UserPromptSubmit" },
  PostToolUse: { state: "working", event: "PostToolUse" },
  PostInvocation: { state: "idle", event: "AfterAgent" },
  Stop: { state: "attention", event: "Stop" },
};

const argvEvent = process.argv[2] || "";
let done = false;

function finish() {
  if (done) return;
  done = true;
  process.stdout.write("{}\n");
  process.exit(0);
}

// Fail-open stdin watchdog (never hang Antigravity if stdin stays open)
const stdinTimer = setTimeout(() => {
  sendEvent({});
}, 400);

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { raw += chunk; });
process.stdin.on("end", () => {
  clearTimeout(stdinTimer);
  let payload = {};
  try {
    if (raw.trim()) payload = JSON.parse(raw);
  } catch {}
  sendEvent(payload);
});
process.stdin.on("error", () => {
  clearTimeout(stdinTimer);
  finish();
});

function hasError(p) {
  return p && p.error !== undefined && p.error !== null && p.error !== false && p.error !== "";
}

function sendToPort(body, index) {
  if (index >= PORTS.length) return finish();
  const req = http.request(
    {
      hostname: "127.0.0.1",
      port: PORTS[index],
      path: "/state",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
      timeout: 150,
    },
    (res) => {
      res.resume();
      res.on("end", finish);
    }
  );
  req.on("timeout", () => {
    req.destroy();
    sendToPort(body, index + 1);
  });
  req.on("error", (err) => {
    if (err && (err.code === "ECONNREFUSED" || err.code === "EHOSTUNREACH")) {
      return sendToPort(body, index + 1);
    }
    finish();
  });
  req.end(body);
}

function sendEvent(payload) {
  const hookName = payload.hookEventName || payload.hook_event_name || argvEvent;
  let mapped = EVENT_MAP[hookName];
  if (!mapped) return finish();

  if (hookName === "PostToolUse" && hasError(payload)) {
    mapped = { state: "error", event: "PostToolUseFailure" };
  } else if (hookName === "Stop") {
    const reason = typeof payload.terminationReason === "string"
      ? payload.terminationReason.toLowerCase()
      : "";
    if (hasError(payload) || reason.includes("error") || reason.includes("failed") || reason.includes("failure")) {
      mapped = { state: "error", event: "StopFailure" };
    } else if (payload.fullyIdle === false) {
      mapped = { state: "working", event: "PostToolUse" };
    }
  }

  const convId = payload.conversationId != null && payload.conversationId !== ""
    ? String(payload.conversationId)
    : "default";
  const sessionId = convId.startsWith("antigravity:") ? convId : `antigravity:${convId}`;
  const body = JSON.stringify({
    state: mapped.state,
    session_id: sessionId,
    event: mapped.event,
    agent_id: "antigravity-cli",
  });

  sendToPort(body, 0);
}
