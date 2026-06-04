/**
 * Protect Markdown elements from translation by replacing them with placeholders.
 */

interface ProtectedSegment {
  placeholder: string;
  original: string;
}

export interface ProtectionResult {
  text: string;
  segments: Map<string, string>;
}

let counter = 0;

function nextPlaceholder(): string {
  return `__MD_PROTECT_${counter++}__`;
}

/**
 * Protect all Markdown elements that should not be translated:
 * - Fenced code blocks
 * - Inline code
 * - URLs
 * - Image paths
 * - HTML tags
 * - Frontmatter (handled separately)
 */
export function protectMarkdown(text: string): ProtectionResult {
  counter = 0;
  const segments = new Map<string, string>();
  let result = text;

  // 1. Protect fenced code blocks
  result = result.replace(/```[\s\S]*?```/g, (match) => {
    const ph = nextPlaceholder();
    segments.set(ph, match);
    return ph;
  });

  // 2. Protect inline code
  result = result.replace(/`[^`\n]+`/g, (match) => {
    const ph = nextPlaceholder();
    segments.set(ph, match);
    return ph;
  });

  // 3. Protect URLs in markdown links [text](url)
  result = result.replace(/\[([^\]]*)\]\(([^)]+)\)/g, (_match, text, url) => {
    const ph = nextPlaceholder();
    segments.set(ph, url);
    return `[${text}](${ph})`;
  });

  // 4. Protect bare URLs
  result = result.replace(/https?:\/\/[^\s)>\]]+/g, (match) => {
    const ph = nextPlaceholder();
    segments.set(ph, match);
    return ph;
  });

  // 5. Protect image references
  result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_match, alt, path) => {
    const ph = nextPlaceholder();
    segments.set(ph, path);
    return `![${alt}](${ph})`;
  });

  // 6. Protect HTML tags
  result = result.replace(/<[^>]+>/g, (match) => {
    const ph = nextPlaceholder();
    segments.set(ph, match);
    return ph;
  });

  return { text: result, segments };
}

/**
 * Restore all protected elements after translation.
 */
export function restoreMarkdown(text: string, segments: Map<string, string>): string {
  let result = text;
  // Restore in reverse order to handle nested placeholders
  const entries = [...segments.entries()].reverse();
  for (const [ph, original] of entries) {
    result = result.replaceAll(ph, original);
  }
  return result;
}
