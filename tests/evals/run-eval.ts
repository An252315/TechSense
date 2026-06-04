#!/usr/bin/env tsx
/**
 * TechSense Eval Harness
 *
 * Runs tech-context-cases.yaml against the translator and reports pass/fail.
 *
 * Usage:
 *   npx tsx tests/evals/run-eval.ts --provider mock
 *   npx tsx tests/evals/run-eval.ts --provider openai-compatible
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import { translateText } from "../../src/commands/translate.js";
import type { TranslateOptions, Domain } from "../../src/types.js";

interface EvalCase {
  input: string;
  expectedDomain: Domain;
  mustInclude: string[];
  mustNotInclude: string[];
  mustIncludeAny?: string[][];
}

interface EvalResult {
  input: string;
  passed: boolean;
  failures: string[];
  domain: Domain;
  translation: string;
  expectedDomain: Domain;
  mustInclude: string[];
  mustNotInclude: string[];
  mustIncludeAny: string[][];
}

const PASS = "\x1b[32m✓\x1b[0m";
const FAIL = "\x1b[31m✗\x1b[0m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";
const CYAN = "\x1b[36m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";

async function loadCases(): Promise<EvalCase[]> {
  const casesPath = resolve(import.meta.dirname ?? ".", "tech-context-cases.yaml");
  const raw = await readFile(casesPath, "utf-8");
  return parse(raw) as EvalCase[];
}

async function runCase(
  evalCase: EvalCase,
  options: Partial<TranslateOptions>
): Promise<EvalResult> {
  const failures: string[] = [];
  const mustIncludeAny = evalCase.mustIncludeAny ?? [];

  try {
    const result = await translateText(evalCase.input, {
      ...options,
      mode: "explain",
    });

    // Check domain
    if (result.domain !== evalCase.expectedDomain) {
      failures.push(
        `domain: expected "${evalCase.expectedDomain}", got "${result.domain}"`
      );
    }

    // Check mustInclude (all terms required)
    for (const term of evalCase.mustInclude) {
      if (!result.translation.includes(term)) {
        failures.push(
          `mustInclude: "${term}" not found in translation`
        );
      }
    }

    // Check mustIncludeAny (at least one from each group required)
    for (const group of mustIncludeAny) {
      const found = group.some(term => result.translation.includes(term));
      if (!found) {
        failures.push(
          `mustIncludeAny: none of [${group.join(", ")}] found in translation`
        );
      }
    }

    // Check mustNotInclude
    for (const term of evalCase.mustNotInclude) {
      if (result.translation.includes(term)) {
        failures.push(
          `mustNotInclude: "${term}" found in translation`
        );
      }
    }

    return {
      input: evalCase.input,
      passed: failures.length === 0,
      failures,
      domain: result.domain,
      translation: result.translation,
      expectedDomain: evalCase.expectedDomain,
      mustInclude: evalCase.mustInclude,
      mustNotInclude: evalCase.mustNotInclude,
      mustIncludeAny,
    };
  } catch (err) {
    return {
      input: evalCase.input,
      passed: false,
      failures: [`error: ${err instanceof Error ? err.message : String(err)}`],
      domain: "general",
      translation: "",
      expectedDomain: evalCase.expectedDomain,
      mustInclude: evalCase.mustInclude,
      mustNotInclude: evalCase.mustNotInclude,
      mustIncludeAny,
    };
  }
}

function printFailureDetail(result: EvalResult) {
  console.log(`  ${DIM}input:${RESET}           ${truncate(result.input, 70)}`);
  console.log(`  ${DIM}expectedDomain:${RESET}  ${result.expectedDomain}`);
  console.log(`  ${DIM}actualDomain:${RESET}    ${result.domain}`);
  if (result.mustInclude.length > 0) {
    console.log(`  ${DIM}mustInclude:${RESET}     [${result.mustInclude.join(", ")}]`);
  }
  if (result.mustIncludeAny.length > 0) {
    console.log(`  ${DIM}mustIncludeAny:${RESET}  ${result.mustIncludeAny.map(g => `[${g.join(" | ")}]`).join(", ")}`);
  }
  if (result.mustNotInclude.length > 0) {
    console.log(`  ${DIM}mustNotInclude:${RESET}  [${result.mustNotInclude.join(", ")}]`);
  }
  if (result.translation) {
    console.log(`  ${DIM}translation:${RESET}     ${truncate(result.translation, 70)}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const providerIdx = args.indexOf("--provider");
  const provider = providerIdx !== -1 ? args[providerIdx + 1] : "mock";

  // If using real provider, check for API key
  if (provider === "openai-compatible") {
    if (!process.env.TECHSENSE_API_KEY) {
      console.log(
        `${YELLOW}⚠ 跳过真实 API 测试：未设置 TECHSENSE_API_KEY 环境变量${RESET}`
      );
      console.log(
        `${DIM}  设置方法：export TECHSENSE_API_KEY=sk-xxx${RESET}`
      );
      console.log(
        `${DIM}  同时需要设置 TECHSENSE_BASE_URL 和 TECHSENSE_MODEL${RESET}`
      );
      process.exit(0);
    }
  }

  console.log(`\n${BOLD}${CYAN}TechSense Eval Harness${RESET}`);
  console.log(`${DIM}Provider: ${provider}${RESET}\n`);

  const cases = await loadCases();
  console.log(`Loaded ${cases.length} eval cases\n`);

  const options: Partial<TranslateOptions> = {
    provider: provider as "mock" | "openai-compatible",
  };

  const results: EvalResult[] = [];
  let passed = 0;
  let failed = 0;

  for (const evalCase of cases) {
    const result = await runCase(evalCase, options);
    results.push(result);

    if (result.passed) {
      passed++;
      console.log(`${PASS} ${DIM}${truncate(result.input, 70)}${RESET}`);
    } else {
      failed++;
      console.log(`${FAIL} ${truncate(result.input, 70)}`);
      for (const failure of result.failures) {
        console.log(`  ${RED}→ ${failure}${RESET}`);
      }
      printFailureDetail(result);
    }
  }

  // Summary
  console.log(`\n${"─".repeat(60)}`);
  console.log(
    `${BOLD}Results: ${GREEN}${passed} passed${RESET}, ${RED}${failed} failed${RESET}, ${cases.length} total${RESET}`
  );

  if (failed > 0) {
    // Group failures by type
    const domainFailures = results.filter((r) =>
      r.failures.some((f) => f.startsWith("domain:"))
    );
    const includeFailures = results.filter((r) =>
      r.failures.some((f) => f.startsWith("mustInclude:"))
    );
    const includeAnyFailures = results.filter((r) =>
      r.failures.some((f) => f.startsWith("mustIncludeAny:"))
    );
    const excludeFailures = results.filter((r) =>
      r.failures.some((f) => f.startsWith("mustNotInclude:"))
    );

    console.log(`\n${BOLD}Failure breakdown:${RESET}`);
    if (domainFailures.length > 0)
      console.log(`  ${RED}Domain mismatch: ${domainFailures.length}${RESET}`);
    if (includeFailures.length > 0)
      console.log(
        `  ${RED}Missing required terms: ${includeFailures.length}${RESET}`
      );
    if (includeAnyFailures.length > 0)
      console.log(
        `  ${RED}Missing any-of-group terms: ${includeAnyFailures.length}${RESET}`
      );
    if (excludeFailures.length > 0)
      console.log(
        `  ${RED}Forbidden terms found: ${excludeFailures.length}${RESET}`
      );
  }

  console.log("");
  process.exit(failed > 0 ? 1 : 0);
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 3) + "...";
}

main().catch((err) => {
  console.error(`${RED}Fatal error: ${err.message}${RESET}`);
  process.exit(1);
});
