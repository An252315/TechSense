import type { TranslateOptions, TranslateResult, Glossary, Domain } from "../types.js";
import { BaseTranslator } from "./base.js";
import { buildSystemPrompt, buildUserPrompt } from "./promptBuilder.js";
import { detectLanguageMix } from "../context/detectLanguageMix.js";

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

/**
 * Clean content before JSON parsing: trim, remove BOM, fix common issues.
 */
export function cleanJsonContent(content: string): string {
  return content
    .replace(/^﻿/, "") // Remove BOM
    .replace(/,\s*([}\]])/g, "$1") // Remove trailing commas
    .trim();
}

/**
 * Extract JSON from model response, handling raw JSON, ```json wrapped,
 * and partial/malformed responses with multiple fallback strategies.
 */
export function extractJson(content: string): unknown {
  const cleaned = cleanJsonContent(content);

  // Strategy 1: Direct JSON parse
  try {
    return JSON.parse(cleaned);
  } catch {
    // Continue
  }

  // Strategy 2: Extract from ```json ... ``` blocks
  const jsonBlockMatch = cleaned.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  if (jsonBlockMatch?.[1]) {
    try {
      return JSON.parse(cleanJsonContent(jsonBlockMatch[1]));
    } catch {
      // Continue
    }
  }

  // Strategy 3: Find first { to last } and try parse
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const candidate = cleaned.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(cleanJsonContent(candidate));
    } catch {
      // Continue
    }

    // Strategy 4: Try fixing the candidate (e.g. unclosed strings, missing quotes)
    try {
      // Attempt to fix truncated JSON by closing open structures
      let fixed = candidate;
      // Count open/close braces and brackets
      const openBraces = (fixed.match(/\{/g) || []).length;
      const closeBraces = (fixed.match(/\}/g) || []).length;
      const openBrackets = (fixed.match(/\[/g) || []).length;
      const closeBrackets = (fixed.match(/\]/g) || []).length;
      // Close unclosed strings
      const quotes = (fixed.match(/"/g) || []).length;
      if (quotes % 2 !== 0) {
        fixed += '"';
      }
      // Close unclosed arrays and objects
      for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += "]";
      for (let i = 0; i < openBraces - closeBraces; i++) fixed += "}";
      return JSON.parse(cleanJsonContent(fixed));
    } catch {
      // Continue
    }
  }

  return null;
}

export class OpenAICompatibleTranslator extends BaseTranslator {
  async translate(
    text: string,
    options: TranslateOptions,
    glossary: Glossary,
    domain: Domain
  ): Promise<TranslateResult> {
    const baseUrl = options.baseUrl ?? process.env.TECHSENSE_BASE_URL;
    const apiKey = options.apiKey ?? process.env.TECHSENSE_API_KEY;
    const model = options.model ?? process.env.TECHSENSE_MODEL ?? "gpt-4o-mini";

    if (!apiKey) {
      throw new Error(
        "未配置 API Key。请通过以下方式之一配置：\n" +
        "  1. 设置环境变量 TECHSENSE_API_KEY\n" +
        "  2. 使用 --api-key 参数\n" +
        "  3. 使用 --provider mock 进行本地测试\n" +
        "  4. 在 techsense.config.yaml 中配置 api-key"
      );
    }

    if (!baseUrl) {
      throw new Error(
        "未配置 API Base URL。请通过以下方式之一配置：\n" +
        "  1. 设置环境变量 TECHSENSE_BASE_URL\n" +
        "  2. 使用 --base-url 参数\n" +
        "  3. 在 techsense.config.yaml 中配置 base-url"
      );
    }

    const inputLanguage = detectLanguageMix(text);
    const systemPrompt = buildSystemPrompt(domain, glossary, options.mode, inputLanguage);
    const userPrompt = buildUserPrompt(text);

    const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 4096,
          response_format: { type: "json_object" },
        }),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(
        `API 请求失败：无法连接到 ${url}\n` +
        `  错误信息：${message}\n` +
        `  请检查 base-url 是否正确，以及网络连接是否正常。`
      );
    }

    if (!response.ok) {
      let errorMessage: string;
      try {
        const errorBody = await response.json() as Record<string, unknown>;
        const apiError = (errorBody.error as Record<string, unknown>)?.message ?? errorBody.message;
        errorMessage = typeof apiError === "string" ? apiError : JSON.stringify(errorBody);
      } catch {
        errorMessage = await response.text().catch(() => "unknown error");
      }

      throw new Error(
        `API 请求失败 (${response.status})：${errorMessage}\n` +
        `  请检查 API Key 和 base-url 是否正确。`
      );
    }

    let data: OpenAIResponse;
    try {
      data = await response.json() as OpenAIResponse;
    } catch {
      throw new Error("API 返回的内容不是合法的 JSON 响应。");
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("API 返回内容为空，请检查模型是否正常工作。");
    }

    const parsed = extractJson(content);

    if (!parsed || typeof parsed !== "object") {
      throw new Error(
        "API 返回的内容无法解析为 JSON。\n" +
        "  原始响应已保存，请使用 --debug 查看。\n" +
        `  原始内容：${content.substring(0, 200)}${content.length > 200 ? "..." : ""}`
      );
    }

    const result = parsed as Record<string, unknown>;

    return {
      source: text,
      translation: typeof result.translation === "string" ? result.translation : text,
      domain,
      terms: Array.isArray(result.terms) ? result.terms : [],
      beginnerExplanation: typeof result.beginnerExplanation === "string"
        ? result.beginnerExplanation
        : undefined,
    };
  }
}
