import type { MarkdownSegment } from "./segmentMarkdown.js";
import { restoreMarkdown as restoreProtected } from "./protectMarkdown.js";

/**
 * Reconstruct Markdown from translated segments.
 */
export function reconstructSegments(segments: MarkdownSegment[], protectedSegments: Map<string, string>): string {
  const parts: string[] = [];

  for (const segment of segments) {
    let content = segment.content;

    // Restore protected elements in non-code segments
    if (segment.type !== "code") {
      content = restoreProtected(content, protectedSegments);
    }

    parts.push(content);
  }

  return parts.join("\n\n");
}
