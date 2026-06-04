import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { resolve, join } from "node:path";
import { writeFile, mkdir, rm } from "node:fs/promises";
import { resolveOptionsAsync, validateConfig } from "../src/config.js";

const testDir = resolve("./test-config-temp");

beforeEach(async () => {
  await mkdir(testDir, { recursive: true });
});

afterEach(async () => {
  await rm(testDir, { recursive: true, force: true });
});

describe("Config file loading", () => {
  it("should load techsense.config.yaml", async () => {
    const configPath = join(testDir, "techsense.config.yaml");
    await writeFile(configPath, `
provider: mock
mode: explain
to: zh
`, "utf-8");

    const options = await resolveOptionsAsync({}, configPath);
    expect(options.provider).toBe("mock");
    expect(options.mode).toBe("explain");
    expect(options.to).toBe("zh");
  });

  it("should load techsense.config.yml", async () => {
    const configPath = join(testDir, "techsense.config.yml");
    await writeFile(configPath, `
provider: openai-compatible
mode: beginner
`, "utf-8");

    const options = await resolveOptionsAsync({}, configPath);
    expect(options.provider).toBe("openai-compatible");
    expect(options.mode).toBe("beginner");
  });

  it("should load .techsenserc as JSON", async () => {
    const configPath = join(testDir, ".techsenserc");
    await writeFile(configPath, JSON.stringify({
      provider: "mock",
      mode: "clean",
      baseUrl: "https://api.example.com",
    }), "utf-8");

    const options = await resolveOptionsAsync({}, configPath);
    expect(options.provider).toBe("mock");
    expect(options.mode).toBe("clean");
    expect(options.baseUrl).toBe("https://api.example.com");
  });

  it("should prioritize CLI args over config file", async () => {
    const configPath = join(testDir, "techsense.config.yaml");
    await writeFile(configPath, `
provider: openai-compatible
mode: clean
`, "utf-8");

    const options = await resolveOptionsAsync(
      { provider: "mock", mode: "explain" },
      configPath
    );
    expect(options.provider).toBe("mock");
    expect(options.mode).toBe("explain");
  });

  it("should use defaults when no config file exists", async () => {
    const options = await resolveOptionsAsync({});
    expect(options.provider).toBe("mock");
    expect(options.mode).toBe("clean");
    expect(options.to).toBe("zh");
  });

  it("should handle invalid config file gracefully", async () => {
    const configPath = join(testDir, "techsense.config.yaml");
    await writeFile(configPath, "invalid: yaml: content: [", "utf-8");

    const options = await resolveOptionsAsync({}, configPath);
    // Should fall back to defaults
    expect(options.provider).toBe("mock");
    expect(options.mode).toBe("clean");
  });

  it("should validate config schema", () => {
    const validConfig = {
      provider: "mock" as const,
      mode: "explain" as const,
      to: "zh" as const,
    };
    expect(() => validateConfig(validConfig)).not.toThrow();

    const invalidConfig = {
      provider: "invalid",
      mode: "invalid",
    };
    expect(() => validateConfig(invalidConfig)).toThrow();
  });
});

describe("Priority resolution", () => {
  it("should prioritize env vars over config file", async () => {
    const originalEnv = process.env.TECHSENSE_BASE_URL;
    process.env.TECHSENSE_BASE_URL = "https://env.example.com";

    try {
      const configPath = join(testDir, "techsense.config.yaml");
      await writeFile(configPath, `
base-url: https://config.example.com
`, "utf-8");

      const options = await resolveOptionsAsync({}, configPath);
      expect(options.baseUrl).toBe("https://env.example.com");
    } finally {
      if (originalEnv) {
        process.env.TECHSENSE_BASE_URL = originalEnv;
      } else {
        delete process.env.TECHSENSE_BASE_URL;
      }
    }
  });

  it("should prioritize CLI args over env vars", async () => {
    const originalEnv = process.env.TECHSENSE_BASE_URL;
    process.env.TECHSENSE_BASE_URL = "https://env.example.com";

    try {
      const options = await resolveOptionsAsync({
        baseUrl: "https://cli.example.com",
      });
      expect(options.baseUrl).toBe("https://cli.example.com");
    } finally {
      if (originalEnv) {
        process.env.TECHSENSE_BASE_URL = originalEnv;
      } else {
        delete process.env.TECHSENSE_BASE_URL;
      }
    }
  });
});
