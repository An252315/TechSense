import type { TranslateResult, OutputMode } from "../types.js";
import { getDomainLabel } from "../context/detectFramework.js";

export function reportMarkdown(result: TranslateResult, mode: OutputMode): string {
  const lines: string[] = [];

  lines.push(result.translation);

  if (mode === "explain" || mode === "beginner") {
    if (result.terms.length > 0) {
      lines.push("");
      lines.push("## 术语解释");
      lines.push("");
      for (const term of result.terms) {
        const termLabel = term.translation
          ? `**${term.term}** → ${term.translation}`
          : `**${term.term}**`;
        lines.push(`- ${termLabel}：${term.explanation}`);
      }
    }
  }

  if (mode === "beginner" && result.beginnerExplanation) {
    lines.push("");
    lines.push("## 💡 初学者理解");
    lines.push("");
    lines.push(result.beginnerExplanation);
  }

  return lines.join("\n");
}
