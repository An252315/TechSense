#!/usr/bin/env node
/**
 * Translate sample files using mock provider.
 * Outputs to samples/out/ with fidelity check.
 *
 * Usage: node scripts/translate-samples.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { execSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const SAMPLES_DIR = join(ROOT, "samples");
const OUT_DIR = join(SAMPLES_DIR, "out");

const PASS = "\x1b[32m✓\x1b[0m";
const FAIL = "\x1b[31m✗\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";
const CYAN = "\x1b[36m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";

mkdirSync(OUT_DIR, { recursive: true });

const mdFiles = readdirSync(SAMPLES_DIR)
  .filter(f => f.endsWith(".md"))
  .map(f => join(SAMPLES_DIR, f));

if (mdFiles.length === 0) {
  console.log(`${RED}No .md files found in samples/${RESET}`);
  process.exit(1);
}

console.log(`\n${BOLD}${CYAN}TechSense Sample Translation${RESET}\n`);

let allPassed = true;

for (const filePath of mdFiles) {
  const name = basename(filePath);
  const outPath = join(OUT_DIR, name);

  try {
    // Run the CLI to translate the file
    const cliPath = join(ROOT, "dist", "cli.cjs");
    execSync(
      `node "${cliPath}" translate "${filePath}" --provider mock --output "${outPath}"`,
      { encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    // Read source and output for fidelity check
    const source = readFileSync(filePath, "utf-8");
    const output = readFileSync(outPath, "utf-8");

    // Inline fidelity checks
    const warnings = [];

    // Check code blocks
    const codeBlocks = source.match(/```[\s\S]*?```/g) || [];
    for (const block of codeBlocks) {
      if (!output.includes(block)) {
        warnings.push(`Missing code block: ${block.slice(0, 60)}...`);
      }
    }

    // Check inline code
    const inlineCodes = source.match(/`[^`\n]+`/g) || [];
    for (const code of inlineCodes) {
      if (!output.includes(code)) {
        warnings.push(`Missing inline code: ${code}`);
      }
    }

    // Check URLs
    const urls = source.match(/https?:\/\/[^\s)>\]]+/g) || [];
    for (const url of urls) {
      if (!output.includes(url)) {
        warnings.push(`Missing URL: ${url}`);
      }
    }

    // Check frontmatter
    const srcFM = source.match(/^---\n[\s\S]*?\n---/);
    const outFM = output.match(/^---\n[\s\S]*?\n---/);
    if (srcFM && outFM && srcFM[0] !== outFM[0]) {
      warnings.push("Frontmatter modified");
    }

    if (warnings.length > 0) {
      console.log(`${FAIL} ${name} — ${warnings.length} fidelity warning(s)`);
      for (const w of warnings) {
        console.log(`  ${RED}→ ${w}${RESET}`);
      }
      allPassed = false;
    } else {
      console.log(`${PASS} ${name} → samples/out/${name} (fidelity: 0 warnings)`);
    }
  } catch (err) {
    console.log(`${FAIL} ${name} — ${err.message.split("\n")[0]}`);
    allPassed = false;
  }
}

console.log(`\n${"─".repeat(50)}`);
if (allPassed) {
  console.log(`${BOLD}${GREEN}All samples translated with 0 fidelity warnings${RESET}\n`);
  process.exit(0);
} else {
  console.log(`${BOLD}${RED}Some samples had fidelity warnings${RESET}\n`);
  process.exit(1);
}
