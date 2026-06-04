import { z } from "zod";
import { resolve, join } from "node:path";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import type { TranslateOptions } from "./types.js";
import { fileExists } from "./utils/fs.js";

const ConfigSchema = z.object({
  provider: z.enum(["openai-compatible", "mock"]).default("mock"),
  baseUrl: z.string().optional(),
  model: z.string().optional(),
  apiKey: z.string().optional(),
  glossary: z.string().optional(),
  to: z.literal("zh").default("zh"),
  mode: z.enum(["clean", "explain", "beginner"]).default("clean"),
});

export type TechSenseConfig = z.infer<typeof ConfigSchema>;

const CONFIG_FILENAMES = [
  "techsense.config.yaml",
  "techsense.config.yml",
  ".techsenserc",
];

/**
 * Search for config file starting from cwd and walking up to root.
 */
async function findConfigFile(startDir: string = process.cwd()): Promise<string | null> {
  let dir = startDir;
  const root = resolve("/");

  while (true) {
    for (const filename of CONFIG_FILENAMES) {
      const filePath = join(dir, filename);
      if (await fileExists(filePath)) {
        return filePath;
      }
    }

    const parent = resolve(dir, "..");
    if (parent === dir || parent === root) break;
    dir = parent;
  }

  return null;
}

/**
 * Load and parse config file.
 */
async function loadConfigFile(configPath?: string): Promise<Partial<TechSenseConfig>> {
  let filePath: string | null = configPath ?? null;

  if (!filePath) {
    filePath = await findConfigFile();
  }

  if (!filePath) {
    return {};
  }

  try {
    const content = await readFile(filePath, "utf-8");

    // Handle .techsenserc (JSON-like or YAML)
    if (filePath.endsWith(".techsenserc")) {
      try {
        return ConfigSchema.partial().parse(JSON.parse(content));
      } catch {
        // Try YAML if JSON fails
        return ConfigSchema.partial().parse(parse(content));
      }
    }

    return ConfigSchema.partial().parse(parse(content));
  } catch {
    return {};
  }
}

/**
 * Resolve options with priority: CLI args > env vars > config file > defaults.
 */
export async function resolveOptionsAsync(
  partial: Partial<TranslateOptions>,
  configPath?: string
): Promise<TranslateOptions> {
  const fileConfig = await loadConfigFile(configPath);

  return {
    to: (partial.to as "zh") ?? (fileConfig.to as "zh") ?? "zh",
    mode: partial.mode ?? fileConfig.mode ?? "clean",
    glossaryPath: partial.glossaryPath ?? fileConfig.glossary,
    provider: partial.provider ?? fileConfig.provider ?? "mock",
    baseUrl: partial.baseUrl ?? process.env.TECHSENSE_BASE_URL ?? fileConfig.baseUrl,
    model: partial.model ?? process.env.TECHSENSE_MODEL ?? fileConfig.model,
    apiKey: partial.apiKey ?? process.env.TECHSENSE_API_KEY ?? fileConfig.apiKey,
    json: partial.json,
  };
}

/**
 * Synchronous fallback for resolveOptions (no file loading).
 */
export function resolveOptions(partial: Partial<TranslateOptions>): TranslateOptions {
  return {
    to: (partial.to as "zh") ?? "zh",
    mode: partial.mode ?? "clean",
    glossaryPath: partial.glossaryPath,
    provider: partial.provider ?? "mock",
    baseUrl: partial.baseUrl ?? process.env.TECHSENSE_BASE_URL,
    model: partial.model ?? process.env.TECHSENSE_MODEL,
    apiKey: partial.apiKey ?? process.env.TECHSENSE_API_KEY,
    json: partial.json,
  };
}

export function validateConfig(data: unknown): TechSenseConfig {
  return ConfigSchema.parse(data);
}
