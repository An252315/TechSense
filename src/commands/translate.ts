import type { TranslateOptions, TranslateResult } from "../types.js";
import { resolveOptionsAsync } from "../config.js";
import { loadGlossary } from "../glossary/loadGlossary.js";
import { detectDomain } from "../context/detectDomain.js";
import { MockTranslator } from "../translator/mockTranslator.js";
import { OpenAICompatibleTranslator } from "../translator/openaiCompatible.js";
import { readFileContent, writeFileContent } from "../utils/fs.js";
import { isMarkdownFile } from "../utils/path.js";
import { parseMarkdown, reconstructMarkdown } from "../markdown/parseMarkdown.js";
import { protectMarkdown, restoreMarkdown } from "../markdown/protectMarkdown.js";
import { segmentMarkdown } from "../markdown/segmentMarkdown.js";
import { reportConsole } from "../reporter/consoleReporter.js";
import { reportJson } from "../reporter/jsonReporter.js";
import { validateMarkdownFidelity } from "../markdown/fidelityChecker.js";

function getTranslator(provider: string) {
  switch (provider) {
    case "openai-compatible":
      return new OpenAICompatibleTranslator();
    case "mock":
    default:
      return new MockTranslator();
  }
}

/**
 * Translate a single text string.
 */
export async function translateText(
  text: string,
  partialOptions: Partial<TranslateOptions>
): Promise<TranslateResult> {
  const options = await resolveOptionsAsync(partialOptions);
  const glossary = await loadGlossary(options.glossaryPath);
  const domain = detectDomain(text);
  const translator = getTranslator(options.provider ?? "mock");

  return translator.translate(text, options, glossary, domain);
}

/**
 * Translate a Markdown file.
 */
export async function translateMarkdown(
  inputPath: string,
  partialOptions: Partial<TranslateOptions>
): Promise<{ result: TranslateResult; output: string; fidelityWarnings: string[] }> {
  const options = await resolveOptionsAsync(partialOptions);
  const glossary = await loadGlossary(options.glossaryPath);
  const translator = getTranslator(options.provider ?? "mock");

  const raw = await readFileContent(inputPath);
  const { frontmatter, content } = parseMarkdown(raw);

  // Protect Markdown elements
  const { text: protectedText, segments } = protectMarkdown(content);

  // Segment into blocks
  const markdownSegments = segmentMarkdown(protectedText);

  // Translate each text segment
  const translatedSegments: string[] = [];
  let lastResult: TranslateResult | null = null;

  for (const segment of markdownSegments) {
    if (segment.type === "code") {
      translatedSegments.push(segment.content);
    } else {
      const domain = detectDomain(segment.content);
      const result = await translator.translate(segment.content, options, glossary, domain);
      translatedSegments.push(result.translation);
      lastResult = result;
    }
  }

  // Reconstruct
  const translatedContent = translatedSegments.join("\n\n");
  const restoredContent = restoreMarkdown(translatedContent, segments);
  const output = reconstructMarkdown(frontmatter, restoredContent);

  // Validate fidelity
  const fidelityWarnings = validateMarkdownFidelity(raw, output);

  return {
    result: lastResult ?? {
      source: content,
      translation: restoredContent,
      domain: "general",
      terms: [],
    },
    output,
    fidelityWarnings,
  };
}

/**
 * Main translate command handler.
 */
export async function handleTranslate(
  input: string,
  partialOptions: Partial<TranslateOptions> & { output?: string }
): Promise<void> {
  const options = await resolveOptionsAsync(partialOptions);
  const isFile = isMarkdownFile(input) || input.endsWith(".md");

  if (isFile) {
    const { result, output, fidelityWarnings } = await translateMarkdown(input, partialOptions);

    // Report fidelity warnings
    if (fidelityWarnings.length > 0) {
      console.warn("\n⚠️  Markdown 完整性检查警告：");
      for (const warning of fidelityWarnings) {
        console.warn(`  - ${warning}`);
      }
      console.warn("");
    }

    if (partialOptions.output) {
      await writeFileContent(partialOptions.output, output);
      console.log(`✅ 翻译完成，已保存到 ${partialOptions.output}`);
    } else if (options.json) {
      console.log(reportJson(result));
    } else {
      reportConsole(result, options.mode);
    }
  } else {
    // Plain text translation
    const result = await translateText(input, partialOptions);

    if (options.json) {
      console.log(reportJson(result));
    } else {
      reportConsole(result, options.mode);
    }
  }
}
