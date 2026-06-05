import type { Domain } from "../types.js";

interface DomainRule {
  domain: Domain;
  keywords: string[];
}

const domainRules: DomainRule[] = [
  {
    domain: "react",
    keywords: ["useState", "useEffect", "hook", "props", "component", "jsx", "render", "state", "react", "usecontext", "usereducer", "usememo", "usecallback", "virtual dom", "re-render"],
  },
  {
    domain: "vue",
    keywords: ["ref", "reactive", "computed", "directive", "component", "vue", "vuex", "pinia", "v-if", "v-for", "v-model"],
  },
  {
    domain: "docker",
    keywords: ["dockerfile", "image", "container", "compose", "volume", "network", "docker", "docker-compose", "buildx"],
  },
  {
    domain: "git",
    keywords: ["commit", "branch", "merge", "rebase", "pull request", "repository", "git", "gitignore", "stash", "cherry-pick"],
  },
  {
    domain: "llm",
    keywords: ["embedding", "prompt", "context window", "inference", "model", "llm", "fine-tune", "fine-tuning", "gpt", "claude", "transformer", "language model"],
  },
  {
    domain: "rag",
    keywords: ["retrieval", "retrieval-augmented", "retrieve", "retriever", "vector database", "vector search", "rerank", "chunk", "embedding", "rag", "semantic search", "similarity", "knowledge base", "grounded", "grounding", "augmented generation", "向量数据库", "向量搜索"],
  },
  {
    domain: "agent",
    keywords: ["tool calling", "planning", "memory", "action", "observation", "agent", "autonomous", "chain of thought"],
  },
  {
    domain: "python",
    keywords: ["venv", "pip", "requirements.txt", "fastapi", "django", "uvicorn", "python", "conda", "pyproject.toml"],
  },
  // Auth must come before backend so that ties are won by auth.
  // E.g. "token is used to authenticate API requests" scores 2 for both;
  // with auth first and >= comparison, auth wins the tie.
  {
    domain: "auth",
    keywords: ["jwt", "authentication", "authenticate", "authorization", "token", "oauth", "session", "cookie", "bearer", "api key", "credential", "login", "logout", "permission", "role", "auth"],
  },
  {
    domain: "backend",
    keywords: ["middleware", "route handler", "controller", "request", "response", "endpoint", "api", "server", "express", "koa", "rest", "graphql"],
  },
];

/**
 * Detect the technical domain of a text based on keyword matching.
 * Returns the domain with the highest keyword match count.
 */
export function detectDomain(text: string): Domain {
  const lowerText = text.toLowerCase();
  let bestDomain: Domain = "general";
  let bestScore = 0;

  for (const rule of domainRules) {
    let score = 0;
    for (const keyword of rule.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomain = rule.domain;
    }
  }

  return bestDomain;
}
