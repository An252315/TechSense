// Core types
export type {
  OutputMode,
  InputLanguage,
  Domain,
  TranslateOptions,
  TermExplanation,
  TranslateResult,
  Glossary,
  Translator,
} from "./types.js";

// Config
export { resolveOptions, resolveOptionsAsync, validateConfig } from "./config.js";

// Glossary
export { defaultGlossary } from "./glossary/defaultGlossary.js";
export { loadGlossary } from "./glossary/loadGlossary.js";
export { protectTerms, restoreTerms } from "./glossary/protectTerms.js";
export { checkTerms } from "./glossary/checkTerms.js";
export { extractTerms } from "./glossary/extractTerms.js";

// Context
export { detectDomain } from "./context/detectDomain.js";
export { detectFramework, getDomainLabel } from "./context/detectFramework.js";
export { classifyTerm } from "./context/termClassifier.js";
export { detectLanguageMix } from "./context/detectLanguageMix.js";

// Translator
export { BaseTranslator } from "./translator/base.js";
export { MockTranslator } from "./translator/mockTranslator.js";
export { OpenAICompatibleTranslator } from "./translator/openaiCompatible.js";
export { buildSystemPrompt, buildUserPrompt } from "./translator/promptBuilder.js";

// Markdown
export { parseMarkdown, reconstructMarkdown } from "./markdown/parseMarkdown.js";
export { segmentMarkdown } from "./markdown/segmentMarkdown.js";
export { protectMarkdown, restoreMarkdown } from "./markdown/protectMarkdown.js";
export { validateMarkdownFidelity, runFidelityCheck } from "./markdown/fidelityChecker.js";

// Reporter
export { reportConsole } from "./reporter/consoleReporter.js";
export { reportMarkdown } from "./reporter/markdownReporter.js";
export { reportJson } from "./reporter/jsonReporter.js";

// Commands
export { handleTranslate, translateText, translateMarkdown } from "./commands/translate.js";
export { handleExplain } from "./commands/explain.js";
export { handleTerms } from "./commands/terms.js";
export { handleGlossaryInit } from "./commands/glossary.js";
