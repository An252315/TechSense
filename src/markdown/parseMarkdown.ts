import matter from "gray-matter";

export interface ParsedMarkdown {
  frontmatter: string;
  content: string;
  data: Record<string, unknown>;
}

/**
 * Extract raw frontmatter string from the input without re-serializing.
 * This preserves dates, quotes, comments, indentation, and ordering exactly.
 */
function extractRawFrontmatter(raw: string): string {
  const trimmed = raw.trimStart();
  if (!trimmed.startsWith("---")) return "";

  // Find the closing ---
  const afterFirst = trimmed.indexOf("---", 3);
  if (afterFirst === -1) return "";

  // Include the closing --- and the trailing newline if present
  const end = afterFirst + 3;
  const rest = trimmed.slice(end);
  const newlineIdx = rest.indexOf("\n");

  if (newlineIdx === 0) {
    // There's a newline right after closing ---
    return trimmed.slice(0, end + 1);
  }

  return trimmed.slice(0, end);
}

/**
 * Parse a Markdown file, separating frontmatter from content.
 * Preserves the raw frontmatter string exactly as-is for faithful reconstruction.
 */
export function parseMarkdown(raw: string): ParsedMarkdown {
  const { data, content } = matter(raw);

  // Extract raw frontmatter directly from the source string
  const frontmatter = extractRawFrontmatter(raw);

  return {
    frontmatter,
    content: content.trimStart(),
    data,
  };
}

/**
 * Reconstruct a Markdown file with frontmatter and translated content.
 */
export function reconstructMarkdown(frontmatter: string, content: string): string {
  return frontmatter + content;
}
