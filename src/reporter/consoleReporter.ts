import pc from "picocolors";
import type { TranslateResult, OutputMode } from "../types.js";
import { getDomainLabel } from "../context/detectFramework.js";

export function reportConsole(result: TranslateResult, mode: OutputMode): void {
  console.log();
  console.log(pc.dim(`── ${getDomainLabel(result.domain)} ──`));
  console.log();
  console.log(result.translation);

  if (mode === "explain" || mode === "beginner") {
    if (result.terms.length > 0) {
      console.log();
      console.log(pc.cyan("📖 术语解释："));
      for (const term of result.terms) {
        const termLabel = term.translation
          ? `${pc.bold(term.term)} → ${term.translation}`
          : pc.bold(term.term);
        console.log(`  • ${termLabel}：${term.explanation}`);
      }
    }
  }

  if (mode === "beginner" && result.beginnerExplanation) {
    console.log();
    console.log(pc.yellow("💡 初学者理解："));
    console.log(`  ${result.beginnerExplanation}`);
  }

  console.log();
}
