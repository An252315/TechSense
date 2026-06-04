import type { Domain } from "../types.js";

/**
 * Classify a term's translation behavior based on domain context.
 * Returns "preserve" if the term should not be translated,
 * "translate" if it should be translated,
 * "explain" if it needs explanation.
 */
export function classifyTerm(term: string, domain: Domain): "preserve" | "translate" | "explain" {
  const lower = term.toLowerCase();

  // Terms that should always be preserved
  const alwaysPreserve = [
    "react", "vue", "docker", "kubernetes", "typescript", "javascript",
    "api", "sdk", "cli", "hook", "usestate", "useeffect", "props",
    "token", "rag", "agent", "node.js", "npm", "git",
  ];

  if (alwaysPreserve.includes(lower)) {
    return "preserve";
  }

  // Domain-specific preservation
  if (domain === "react" && ["jsx", "tsx", "virtual dom", "fiber"].includes(lower)) {
    return "preserve";
  }

  if (domain === "llm" && ["token", "embedding", "prompt", "inference"].includes(lower)) {
    return "preserve";
  }

  if (domain === "rag" && ["embedding", "vector", "chunk", "rerank"].includes(lower)) {
    return "preserve";
  }

  // Terms that need explanation
  const needsExplain = [
    "hook", "state", "props", "middleware", "token", "context",
    "component", "render", "embedding", "chunk",
  ];

  if (needsExplain.includes(lower)) {
    return "explain";
  }

  return "translate";
}
