/**
 * Markdown Fidelity Checker
 *
 * Validates that critical Markdown elements are preserved after translation:
 * - Fenced code blocks
 * - Inline code
 * - URLs
 * - Markdown link URLs
 * - Image paths
 * - Frontmatter
 * - MDX components
 */

interface FidelityCheck {
  name: string;
  pattern: RegExp;
  extract: (text: string) => string[];
  severity: "error" | "warning";
}

const checks: FidelityCheck[] = [
  {
    name: "fenced code block",
    pattern: /```[\s\S]*?```/g,
    extract: (text) => text.match(/```[\s\S]*?```/g) ?? [],
    severity: "error",
  },
  {
    name: "inline code",
    pattern: /`[^`\n]+`/g,
    extract: (text) => text.match(/`[^`\n]+`/g) ?? [],
    severity: "error",
  },
  {
    name: "URL",
    pattern: /https?:\/\/[^\s)>\]]+/g,
    extract: (text) => text.match(/https?:\/\/[^\s)>\]]+/g) ?? [],
    severity: "error",
  },
  {
    name: "Markdown link URL",
    pattern: /\[([^\]]*)\]\(([^)]+)\)/g,
    extract: (text) => {
      const matches: string[] = [];
      let match;
      const regex = /\[([^\]]*)\]\(([^)]+)\)/g;
      while ((match = regex.exec(text)) !== null) {
        matches.push(match[2]); // Extract URL part
      }
      return matches;
    },
    severity: "error",
  },
  {
    name: "image path",
    pattern: /!\[([^\]]*)\]\(([^)]+)\)/g,
    extract: (text) => {
      const matches: string[] = [];
      let match;
      const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
      while ((match = regex.exec(text)) !== null) {
        matches.push(match[2]); // Extract path part
      }
      return matches;
    },
    severity: "error",
  },
  {
    name: "frontmatter",
    pattern: /^---\n[\s\S]*?\n---/m,
    extract: (text) => {
      const match = text.match(/^---\n[\s\S]*?\n---/m);
      return match ? [match[0]] : [];
    },
    severity: "warning",
  },
  {
    name: "MDX component",
    pattern: /<[A-Z][a-zA-Z]*[\s>][^>]*\/?>/g,
    extract: (text) => text.match(/<[A-Z][a-zA-Z]*[\s>][^>]*\/?>/g) ?? [],
    severity: "warning",
  },
];

/**
 * Validate that critical elements in the source are preserved in the output.
 * Returns an array of warning messages for missing elements.
 */
export function validateMarkdownFidelity(source: string, output: string): string[] {
  const warnings: string[] = [];

  for (const check of checks) {
    const sourceElements = check.extract(source);

    if (sourceElements.length === 0) continue;

    const outputElements = check.extract(output);

    // Check if all source elements exist in output
    for (const element of sourceElements) {
      if (!output.includes(element)) {
        const prefix = check.severity === "error" ? "🔴" : "⚠️";
        const truncated = element.length > 60
          ? element.substring(0, 57) + "..."
          : element;
        warnings.push(
          `${prefix} ${check.name} 可能被破坏：\n` +
          `     源内容：${truncated}\n` +
          `     未在翻译结果中找到`
        );
      }
    }
  }

  return warnings;
}

/**
 * Run a standalone fidelity check on a file.
 * Returns detailed results for each check.
 */
export function runFidelityCheck(source: string, output: string): Array<{
  check: string;
  sourceCount: number;
  outputCount: number;
  missing: string[];
  status: "pass" | "fail" | "warn";
}> {
  const results: Array<{
    check: string;
    sourceCount: number;
    outputCount: number;
    missing: string[];
    status: "pass" | "fail" | "warn";
  }> = [];

  for (const check of checks) {
    const sourceElements = check.extract(source);
    const outputElements = check.extract(output);

    if (sourceElements.length === 0) {
      results.push({
        check: check.name,
        sourceCount: 0,
        outputCount: 0,
        missing: [],
        status: "pass",
      });
      continue;
    }

    const missing = sourceElements.filter(el => !output.includes(el));

    results.push({
      check: check.name,
      sourceCount: sourceElements.length,
      outputCount: outputElements.length,
      missing,
      status: missing.length > 0
        ? check.severity === "error" ? "fail" : "warn"
        : "pass",
    });
  }

  return results;
}
