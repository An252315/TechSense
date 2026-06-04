#!/usr/bin/env node
import { Command } from "commander";
import { handleTranslate } from "./commands/translate.js";
import { handleExplain } from "./commands/explain.js";
import { handleTerms } from "./commands/terms.js";
import { handleGlossaryInit } from "./commands/glossary.js";

const program = new Command();

program
  .name("techsense")
  .description("Translate technical English like a developer, not a dictionary.")
  .version("0.1.0");

program
  .command("translate")
  .description("Translate technical text or Markdown file")
  .argument("<input>", "Text or Markdown file path to translate")
  .option("-o, --output <path>", "Output file path (for Markdown)")
  .option("--to <lang>", "Target language", "zh")
  .option("--mode <mode>", "Output mode: clean, explain, beginner", "clean")
  .option("--json", "Output as JSON")
  .option("--provider <provider>", "Translation provider: mock, openai-compatible", "mock")
  .option("--base-url <url>", "API base URL for OpenAI-compatible provider")
  .option("--model <model>", "Model name")
  .option("--api-key <key>", "API key")
  .option("--glossary <path>", "Custom glossary file path")
  .action(async (input, opts) => {
    try {
      await handleTranslate(input, {
        to: opts.to,
        mode: opts.mode,
        json: opts.json,
        provider: opts.provider,
        baseUrl: opts.baseUrl,
        model: opts.model,
        apiKey: opts.apiKey,
        glossaryPath: opts.glossary,
        output: opts.output,
      });
    } catch (err) {
      console.error(`❌ 错误：${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

program
  .command("explain")
  .description("Explain a technical concept")
  .argument("<text>", "Technical text to explain")
  .option("--to <lang>", "Target language", "zh")
  .option("--json", "Output as JSON")
  .option("--provider <provider>", "Translation provider: mock, openai-compatible", "mock")
  .option("--base-url <url>", "API base URL")
  .option("--model <model>", "Model name")
  .option("--api-key <key>", "API key")
  .option("--glossary <path>", "Custom glossary file path")
  .action(async (text, opts) => {
    try {
      await handleExplain(text, {
        to: opts.to,
        json: opts.json,
        provider: opts.provider,
        baseUrl: opts.baseUrl,
        model: opts.model,
        apiKey: opts.apiKey,
        glossaryPath: opts.glossary,
      });
    } catch (err) {
      console.error(`❌ 错误：${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

program
  .command("terms")
  .description("Extract technical terms from text or file")
  .argument("<input>", "Text or file path")
  .option("--json", "Output as JSON")
  .option("--glossary <path>", "Custom glossary file path")
  .action(async (input, opts) => {
    try {
      await handleTerms(input, {
        json: opts.json,
        glossaryPath: opts.glossary,
      });
    } catch (err) {
      console.error(`❌ 错误：${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

program
  .command("glossary")
  .description("Manage glossary")
  .command("init")
  .description("Initialize a new glossary file")
  .option("-o, --output <path>", "Output path", "tech-glossary.yaml")
  .action(async (opts) => {
    try {
      await handleGlossaryInit({ output: opts.output });
    } catch (err) {
      console.error(`❌ 错误：${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

program.parse();
