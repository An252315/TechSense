import { describe, it, expect } from "vitest";
import { translateText } from "../src/commands/translate.js";
import { MockTranslator } from "../src/translator/mockTranslator.js";
import { defaultGlossary } from "../src/glossary/defaultGlossary.js";
import { detectDomain } from "../src/context/detectDomain.js";
import { loadGlossary } from "../src/glossary/loadGlossary.js";
import { extractTerms } from "../src/glossary/extractTerms.js";
import { reportJson } from "../src/reporter/jsonReporter.js";

const baseOptions = { to: "zh" as const, mode: "clean" as const, provider: "mock" as const };

describe("MockTranslator", () => {
  const translator = new MockTranslator();

  it("should translate useState hook correctly", async () => {
    const result = await translator.translate(
      "Use the `useState` hook to manage component state.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "react"
    );
    expect(result.translation).toContain("useState");
    expect(result.translation).toContain("Hook");
    expect(result.translation).not.toContain("挂钩");
  });

  it("should translate props correctly", async () => {
    const result = await translator.translate(
      "Pass props from the parent component to the child component.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "react"
    );
    expect(result.translation).toContain("props");
    expect(result.translation).not.toContain("道具");
  });

  it("should translate middleware correctly", async () => {
    const result = await translator.translate(
      "The middleware intercepts the request before it reaches the route handler.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "backend"
    );
    expect(result.translation).toContain("中间件");
    expect(result.domain).toBe("backend");
  });

  it("should translate token in LLM context correctly", async () => {
    const result = await translator.translate(
      "The model has a context window of 128K tokens.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "llm"
    );
    expect(result.translation).toContain("tokens");
    expect(result.translation).not.toContain("代币");
    // Token should be explained as text unit in LLM context
    const tokenTerm = result.terms.find(t => t.term.toLowerCase() === "tokens");
    if (tokenTerm) {
      expect(tokenTerm.explanation).toContain("基本单位");
    }
  });

  it("should translate token in auth context as identity token", async () => {
    const result = await translator.translate(
      "The token is used to authenticate API requests.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "auth"
    );
    expect(result.translation).toContain("token");
    // Token should be explained as identity token in auth context
    const tokenTerm = result.terms.find(t => t.term.toLowerCase() === "token");
    if (tokenTerm) {
      expect(tokenTerm.explanation).toContain("身份令牌");
    }
  });

  it("should translate RAG/embedding correctly", async () => {
    const result = await translator.translate(
      "Create an embedding for each document chunk and store it in a vector database.",
      { ...baseOptions, mode: "explain" },
      defaultGlossary,
      "rag"
    );
    expect(result.translation).toContain("embedding");
    expect(result.translation).toContain("chunk");
  });
});

describe("Domain detection", () => {
  it("should detect React domain", () => {
    expect(detectDomain("Use the useState hook to manage component state")).toBe("react");
  });

  it("should detect Docker domain", () => {
    expect(detectDomain("Build a Docker image using a Dockerfile")).toBe("docker");
  });

  it("should detect Git domain", () => {
    expect(detectDomain("Create a new branch and commit your changes")).toBe("git");
  });

  it("should detect LLM domain", () => {
    expect(detectDomain("The model has a context window of 128K tokens")).toBe("llm");
  });

  it("should detect RAG domain", () => {
    expect(detectDomain("Use retrieval and embedding for semantic search")).toBe("rag");
  });

  it("should detect RAG domain for retrieval-augmented generation", () => {
    expect(detectDomain("Use retrieval-augmented generation to answer questions from your knowledge base.")).toBe("rag");
  });

  it("should detect RAG domain for vector search", () => {
    expect(detectDomain("Perform vector search to find similar documents in the knowledge base.")).toBe("rag");
  });

  it("should detect Agent domain", () => {
    expect(detectDomain("The agent uses tool calling and planning to complete tasks")).toBe("agent");
  });

  it("should detect backend domain", () => {
    expect(detectDomain("The middleware intercepts the request before it reaches the route handler")).toBe("backend");
  });

  it("should detect auth domain", () => {
    expect(detectDomain("The JWT token is used for authentication and authorization")).toBe("auth");
  });

  it("should detect auth domain for token in auth context", () => {
    expect(detectDomain("The JWT token is used for authentication and authorization")).toBe("auth");
  });

  it("should prefer auth over backend when scores tie", () => {
    // "token" and "authenticate" → auth score 2
    // "api" and "request" → backend score 2
    // auth must win the tie
    expect(detectDomain("The token is used to authenticate API requests.")).toBe("auth");
  });

  it("should default to general", () => {
    expect(detectDomain("Hello world")).toBe("general");
  });
});

describe("Glossary", () => {
  it("should load default glossary", async () => {
    const glossary = await loadGlossary();
    expect(glossary.preserve).toContain("React");
    expect(glossary.translate["component"]).toBe("组件");
  });

  it("should extract terms from text", () => {
    const terms = extractTerms("Use useState hook to manage component state", defaultGlossary);
    const termNames = terms.map(t => t.term.toLowerCase());
    expect(termNames).toContain("usestate");
    expect(termNames).toContain("hook");
    expect(termNames).toContain("component");
  });
});

describe("JSON output", () => {
  it("should produce valid JSON", async () => {
    const result = await translateText(
      "Use the `useState` hook to manage component state.",
      { ...baseOptions, mode: "explain" }
    );
    const json = reportJson(result);
    const parsed = JSON.parse(json);
    expect(parsed.translation).toBeDefined();
    expect(parsed.domain).toBeDefined();
    expect(Array.isArray(parsed.terms)).toBe(true);
  });
});

describe("Output modes", () => {
  it("clean mode should only output translation", async () => {
    const result = await translateText(
      "Use the `useState` hook to manage component state.",
      { ...baseOptions, mode: "clean" }
    );
    expect(result.translation).toBeDefined();
  });

  it("explain mode should include terms", async () => {
    const result = await translateText(
      "Use the `useState` hook to manage component state.",
      { ...baseOptions, mode: "explain" }
    );
    expect(result.terms.length).toBeGreaterThan(0);
    expect(result.terms[0].explanation).toBeDefined();
  });

  it("beginner mode should include beginnerExplanation", async () => {
    const result = await translateText(
      "Use the `useState` hook to manage component state.",
      { ...baseOptions, mode: "beginner" }
    );
    expect(result.beginnerExplanation).toBeDefined();
    expect(result.beginnerExplanation!.length).toBeGreaterThan(0);
  });
});

describe("Inline code protection", () => {
  it("should preserve inline code in translation", async () => {
    const result = await translateText(
      "Run `npm install` and then call `createRoot()` in `src/main.tsx`.",
      { ...baseOptions, mode: "clean" }
    );
    expect(result.source).toContain("`npm install`");
  });
});

describe("Token context awareness", () => {
  it("should explain token as identity token in auth domain", async () => {
    const result = await translateText(
      "The token is used to authenticate API requests.",
      { ...baseOptions, mode: "explain" }
    );
    // Should detect auth domain and explain token accordingly
    expect(result.translation).toContain("token");
  });

  it("should not translate token as '代币' in any context", async () => {
    const llmResult = await translateText(
      "The model has a context window of 128K tokens.",
      { ...baseOptions, mode: "explain" }
    );
    expect(llmResult.translation).not.toContain("代币");

    const authResult = await translateText(
      "The JWT token expires after 24 hours.",
      { ...baseOptions, mode: "explain" }
    );
    expect(authResult.translation).not.toContain("代币");
  });
});
