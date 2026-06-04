/**
 * Segment Markdown content into translatable blocks.
 * Each block is either a text block (to translate) or a code block (to preserve).
 */

export interface MarkdownSegment {
  type: "text" | "code" | "heading" | "list" | "blockquote";
  content: string;
  index: number;
}

/**
 * Split Markdown content into segments for translation.
 * Preserves code blocks and separates headings, lists, and regular text.
 */
export function segmentMarkdown(content: string): MarkdownSegment[] {
  const segments: MarkdownSegment[] = [];
  const lines = content.split("\n");
  let currentBlock: string[] = [];
  let currentType: MarkdownSegment["type"] = "text";
  let inCodeBlock = false;
  let index = 0;

  function flush() {
    if (currentBlock.length > 0) {
      const text = currentBlock.join("\n").trim();
      if (text) {
        segments.push({ type: currentType, content: text, index: index++ });
      }
      currentBlock = [];
    }
  }

  for (const line of lines) {
    // Check for fenced code block boundaries
    if (line.trimStart().startsWith("```")) {
      if (inCodeBlock) {
        // End of code block
        currentBlock.push(line);
        inCodeBlock = false;
        flush();
        currentType = "text";
      } else {
        // Start of code block
        flush();
        currentType = "code";
        inCodeBlock = true;
        currentBlock.push(line);
      }
      continue;
    }

    if (inCodeBlock) {
      currentBlock.push(line);
      continue;
    }

    // Detect headings
    if (/^#{1,6}\s/.test(line)) {
      flush();
      currentType = "heading";
      currentBlock.push(line);
      flush();
      currentType = "text";
      continue;
    }

    // Detect list items
    if (/^\s*[-*+]\s/.test(line) || /^\s*\d+\.\s/.test(line)) {
      if (currentType !== "list") {
        flush();
        currentType = "list";
      }
      currentBlock.push(line);
      continue;
    }

    // Detect blockquotes
    if (/^\s*>/.test(line)) {
      if (currentType !== "blockquote") {
        flush();
        currentType = "blockquote";
      }
      currentBlock.push(line);
      continue;
    }

    // Regular text
    if (currentType !== "text") {
      flush();
      currentType = "text";
    }
    currentBlock.push(line);
  }

  flush();
  return segments;
}
