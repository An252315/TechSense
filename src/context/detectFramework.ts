import type { Domain } from "../types.js";

/**
 * Detect the framework from a text.
 * Returns a human-readable framework name.
 */
export function detectFramework(text: string): string {
  const lower = text.toLowerCase();

  if (lower.includes("react") || lower.includes("jsx") || lower.includes("tsx")) return "React";
  if (lower.includes("vue") || lower.includes("v-if") || lower.includes("v-for")) return "Vue";
  if (lower.includes("angular")) return "Angular";
  if (lower.includes("svelte")) return "Svelte";
  if (lower.includes("next.js") || lower.includes("nextjs")) return "Next.js";
  if (lower.includes("nuxt")) return "Nuxt";
  if (lower.includes("express")) return "Express";
  if (lower.includes("fastapi")) return "FastAPI";
  if (lower.includes("django")) return "Django";
  if (lower.includes("flask")) return "Flask";
  if (lower.includes("docker")) return "Docker";
  if (lower.includes("kubernetes") || lower.includes("k8s")) return "Kubernetes";

  return "general";
}

/**
 * Get a human-readable domain label.
 */
export function getDomainLabel(domain: Domain): string {
  const labels: Record<Domain, string> = {
    react: "React",
    vue: "Vue",
    docker: "Docker",
    git: "Git",
    llm: "LLM / AI",
    rag: "RAG / AI",
    agent: "AI Agent",
    python: "Python",
    backend: "Backend",
    auth: "Auth",
    general: "通用",
  };
  return labels[domain] ?? "通用";
}
