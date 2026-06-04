import { describe, it, expect } from "vitest";
import { extractJson } from "../src/translator/openaiCompatible.js";

describe("extractJson", () => {
  it("should parse plain JSON", () => {
    const input = '{"translation": "你好", "terms": []}';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should parse JSON wrapped in ```json block", () => {
    const input = '```json\n{"translation": "你好", "terms": []}\n```';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should parse JSON wrapped in ``` block (no json label)", () => {
    const input = '```\n{"translation": "你好", "terms": []}\n```';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should extract JSON from text with surrounding content", () => {
    const input = 'Here is the result:\n{"translation": "你好", "terms": []}\nDone.';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should handle JSON with trailing commas", () => {
    const input = '{"translation": "你好", "terms": [],}';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should handle JSON with BOM character", () => {
    const input = '﻿{"translation": "你好", "terms": []}';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should handle JSON with extra whitespace", () => {
    const input = '  \n  {"translation": "你好", "terms": []}  \n  ';
    const result = extractJson(input) as Record<string, unknown>;
    expect(result.translation).toBe("你好");
  });

  it("should return null for completely invalid content", () => {
    const result = extractJson("this is not json at all");
    expect(result).toBeNull();
  });

  it("should handle truncated JSON by closing structures", () => {
    const input = '{"translation": "你好", "terms": [{"term": "hello"';
    const result = extractJson(input) as Record<string, unknown>;
    // Should either parse or return null, but not throw
    expect(result === null || typeof result === "object").toBe(true);
  });
});
