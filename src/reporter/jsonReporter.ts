import type { TranslateResult } from "../types.js";

export function reportJson(result: TranslateResult): string {
  return JSON.stringify(
    {
      source: result.source,
      translation: result.translation,
      domain: result.domain,
      terms: result.terms,
      beginnerExplanation: result.beginnerExplanation,
    },
    null,
    2
  );
}
