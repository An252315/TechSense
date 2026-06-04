#!/usr/bin/env node
/**
 * Smoke test: npm pack → install in temp dir → verify CLI works
 *
 * Usage: node scripts/smoke.mjs
 * Exit code 1 on failure.
 */

import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const PASS = "\x1b[32m✓\x1b[0m";
const FAIL = "\x1b[31m✗\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";
const CYAN = "\x1b[36m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";

let failed = false;
let tempDir;

function run(cmd, opts = {}) {
  return execSync(cmd, {
    encoding: "utf-8",
    stdio: ["pipe", "pipe", "pipe"],
    ...opts,
  });
}

function step(label, fn) {
  try {
    fn();
    console.log(`${PASS} ${label}`);
  } catch (err) {
    failed = true;
    console.log(`${FAIL} ${label}`);
    console.log(`  ${RED}${err.message.split("\n")[0]}${RESET}`);
  }
}

// Helper to run the installed CLI binary directly (avoids npx registry lookup)
function runCli(args, cwd) {
  const binPath = join(cwd, "node_modules", ".bin", "techsense");
  // On Windows, .bin contains .cmd shims; use node to run the actual .cjs file
  const cliPath = join(cwd, "node_modules", "techsense", "dist", "cli.cjs");
  return run(`node "${cliPath}" ${args}`, { cwd });
}

console.log(`\n${BOLD}${CYAN}TechSense Smoke Test${RESET}\n`);

// Step 1: npm pack
step("npm pack", () => {
  run("npm pack --quiet", { cwd: ROOT });
});

// Step 2: Create temp directory
step("Create temp directory", () => {
  tempDir = mkdtempSync(join(tmpdir(), "techsense-smoke-"));
  console.log(`  ${DIM}${tempDir}${RESET}`);
});

// Step 3: npm init + install
step("npm init + install tgz", () => {
  run("npm init -y", { cwd: tempDir });
  const tgzFiles = run("ls *.tgz", { cwd: ROOT }).trim().split("\n");
  const tgz = tgzFiles[tgzFiles.length - 1]; // latest
  const tgzPath = join(ROOT, tgz);
  // Quote the path to handle spaces
  run(`npm install "${tgzPath}"`, { cwd: tempDir });
});

// Step 4: techsense --help
step("techsense --help", () => {
  const out = runCli("--help", tempDir);
  if (!out.includes("techsense")) throw new Error("--help output missing 'techsense'");
  if (!out.includes("translate")) throw new Error("--help output missing 'translate'");
});

// Step 5: techsense translate (mock)
step('techsense translate "Use the useState hook." --provider mock', () => {
  const out = runCli('translate "Use the useState hook." --provider mock', tempDir);
  // Mock translator preserves "hook" (lowercase) from preserve list
  if (out.includes("挂钩")) throw new Error("Output contains '挂钩' (should be hook/Hook)");
  if (!out.includes("useState")) throw new Error("Output missing 'useState'");
});

// Step 6: techsense explain (mock)
step('techsense explain "The token expires in 24h." --provider mock', () => {
  runCli('explain "The token expires in 24h." --provider mock', tempDir);
});

// Step 7: techsense terms
step('techsense terms "useState hook"', () => {
  runCli('terms "useState hook"', tempDir);
});

// Cleanup
if (tempDir) {
  try {
    rmSync(tempDir, { recursive: true, force: true });
  } catch {
    // Windows may have locked files
  }
}

// Clean up tgz
try {
  const tgzFiles = run("ls *.tgz", { cwd: ROOT }).trim().split("\n");
  for (const t of tgzFiles) {
    if (t) rmSync(join(ROOT, t), { force: true });
  }
} catch {
  // ignore
}

console.log(`\n${"─".repeat(50)}`);
if (failed) {
  console.log(`${BOLD}${RED}Smoke test FAILED${RESET}\n`);
  process.exit(1);
} else {
  console.log(`${BOLD}${GREEN}Smoke test PASSED${RESET}\n`);
  process.exit(0);
}
