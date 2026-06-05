export type OutputMode = "clean" | "explain" | "beginner";

export type InputLanguage = "english" | "chinese" | "mixed";

export type Domain =
  | "react"
  | "vue"
  | "docker"
  | "git"
  | "llm"
  | "rag"
  | "agent"
  | "python"
  | "backend"
  | "auth"
  | "general";

export interface TranslateOptions {
  to: "zh";
  mode: OutputMode;
  glossaryPath?: string;
  provider?: "openai-compatible" | "mock";
  baseUrl?: string;
  model?: string;
  apiKey?: string;
  json?: boolean;
}

export interface TermExplanation {
  term: string;
  translation?: string;
  explanation: string;
  reason?: string;
}

export interface TranslateResult {
  source: string;
  translation: string;
  domain: Domain;
  terms: TermExplanation[];
  beginnerExplanation?: string;
}

export interface Glossary {
  preserve: string[];
  translate: Record<string, string>;
  explain: Record<string, string>;
}

export interface Translator {
  translate(text: string, options: TranslateOptions, glossary: Glossary, domain: Domain): Promise<TranslateResult>;
}
