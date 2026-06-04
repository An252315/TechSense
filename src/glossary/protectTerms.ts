import type { Glossary } from "../types.js";
import { escapeRegExp } from "../utils/regex.js";

/**
 * Replace glossary terms with placeholders before translation,
 * then restore them after translation.
 */
export function protectTerms(text: string, glossary: Glossary): { protected: string; map: Map<string, string> } {
  const map = new Map<string, string>();
  let result = text;

  // Protect preserved terms (case-sensitive)
  for (const term of glossary.preserve) {
    const placeholder = `__TECHSENSE_${map.size}__`;
    const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, "g");
    if (regex.test(result)) {
      result = result.replace(regex, placeholder);
      map.set(placeholder, term);
    }
  }

  return { protected: result, map };
}

export function restoreTerms(text: string, map: Map<string, string>): string {
  let result = text;
  for (const [placeholder, term] of map) {
    result = result.replaceAll(placeholder, term);
  }
  return result;
}
