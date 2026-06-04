// Protect inline code, code blocks, URLs, file paths, commands from translation
export const PATTERNS = {
  fencedCodeBlock: /```[\s\S]*?```/g,
  inlineCode: /`[^`\n]+`/g,
  url: /https?:\/\/[^\s)>\]]+/g,
  markdownLink: /\[([^\]]*)\]\(([^)]+)\)/g,
  imagePath: /!\[([^\]]*)\]\(([^)]+)\)/g,
  filePath: /(?:\/[\w.-]+)+\.\w+/g,
  command: /(?:npm|yarn|pnpm|bun|git|docker|pip|cargo|go)\s+[\w\s-]+/g,
} as const;

export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
