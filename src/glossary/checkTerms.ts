import type { Glossary, TermExplanation } from "../types.js";

/**
 * Check which glossary terms appear in the text and return explanations.
 */
export function checkTerms(text: string, glossary: Glossary): TermExplanation[] {
  const found: TermExplanation[] = [];
  const seen = new Set<string>();

  const lowerText = text.toLowerCase();

  // Check preserved terms
  for (const term of glossary.preserve) {
    if (lowerText.includes(term.toLowerCase()) && !seen.has(term.toLowerCase())) {
      seen.add(term.toLowerCase());
      const explanation = glossary.explain[term.toLowerCase()];
      if (explanation) {
        found.push({ term, explanation });
      }
    }
  }

  // Check translatable terms
  for (const [term, translation] of Object.entries(glossary.translate)) {
    if (lowerText.includes(term.toLowerCase()) && !seen.has(term.toLowerCase())) {
      seen.add(term.toLowerCase());
      const explanation = glossary.explain[term.toLowerCase()];
      found.push({
        term,
        translation,
        explanation: explanation ?? `${term}，中文译为「${translation}」`,
      });
    }
  }

  return found;
}
