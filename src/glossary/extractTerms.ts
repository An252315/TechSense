import type { Glossary, TermExplanation } from "../types.js";

/**
 * Extract technical terms from text based on glossary.
 * Returns terms with their translations and explanations.
 */
export function extractTerms(text: string, glossary: Glossary): TermExplanation[] {
  const terms: TermExplanation[] = [];
  const seen = new Set<string>();
  const lowerText = text.toLowerCase();

  // Extract preserved terms
  for (const term of glossary.preserve) {
    const lowerTerm = term.toLowerCase();
    if (lowerText.includes(lowerTerm) && !seen.has(lowerTerm)) {
      seen.add(lowerTerm);
      terms.push({
        term,
        explanation: glossary.explain[lowerTerm] ?? `${term} 是一个技术术语，通常保留英文不翻译。`,
      });
    }
  }

  // Extract translatable terms
  for (const [term, translation] of Object.entries(glossary.translate)) {
    const lowerTerm = term.toLowerCase();
    if (lowerText.includes(lowerTerm) && !seen.has(lowerTerm)) {
      seen.add(lowerTerm);
      const explanation = glossary.explain[lowerTerm];
      terms.push({
        term,
        translation,
        explanation: explanation ?? `${term}，中文译为「${translation}」`,
      });
    }
  }

  return terms;
}
