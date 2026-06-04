import { resolve, extname } from "node:path";

export function resolvePath(p: string): string {
  return resolve(p);
}

export function isMarkdownFile(filePath: string): boolean {
  const ext = extname(filePath).toLowerCase();
  return [".md", ".markdown", ".mdx"].includes(ext);
}
