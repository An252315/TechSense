import { describe, it, expect } from "vitest";
import { detectLanguageMix } from "../src/context/detectLanguageMix.js";

describe("detectLanguageMix", () => {
  // ── English inputs ──────────────────────────────────────────────────────

  it("should detect pure English input", () => {
    expect(detectLanguageMix("Use the useState hook to manage component state.")).toBe("english");
  });

  it("should detect English with code", () => {
    expect(detectLanguageMix("Run `npm install` to install dependencies.")).toBe("english");
  });

  it("should detect empty or whitespace-only input as English", () => {
    expect(detectLanguageMix("")).toBe("english");
    expect(detectLanguageMix("   ")).toBe("english");
  });

  // ── Chinese inputs ─────────────────────────────────────────────────────

  it("should detect pure Chinese input", () => {
    expect(detectLanguageMix("帮我看看这段代码有没有问题")).toBe("chinese");
  });

  it("should detect Chinese with minimal English", () => {
    expect(detectLanguageMix("这个功能的实现方式需要优化一下")).toBe("chinese");
  });

  // ── Mixed inputs ───────────────────────────────────────────────────────

  it("should detect mixed Chinese-English with technical terms", () => {
    expect(detectLanguageMix("这个 component 的 state 怎么用 hook 管理？")).toBe("mixed");
  });

  it("should detect mixed with backend terms", () => {
    expect(detectLanguageMix("帮我看看这个 middleware 是不是没处理 token 验证？")).toBe("mixed");
  });

  it("should detect mixed with RAG terms", () => {
    expect(detectLanguageMix("RAG 的 embedding 和 chunk 怎么配合使用？")).toBe("mixed");
  });

  it("should detect mixed with Docker terms", () => {
    expect(detectLanguageMix("这个 Docker container 的 volume 挂载路径对吗？")).toBe("mixed");
  });

  it("should detect mixed with Git terms", () => {
    expect(detectLanguageMix("git commit 之前要不要先 stash 一下？")).toBe("mixed");
  });

  it("should detect mixed with LLM terms", () => {
    expect(detectLanguageMix("这个模型的 context window 只有 4K，够用吗？")).toBe("mixed");
  });

  it("should detect mixed with auth terms", () => {
    expect(detectLanguageMix("JWT token 过期了怎么自动刷新？")).toBe("mixed");
  });

  it("should detect mixed with Vue terms", () => {
    expect(detectLanguageMix("Vue 的 computed 和 watch 有什么区别？")).toBe("mixed");
  });

  it("should detect mixed with Python terms", () => {
    expect(detectLanguageMix("Python 的 venv 和 conda 哪个好用？")).toBe("mixed");
  });

  it("should detect mixed with agent terms", () => {
    expect(detectLanguageMix("这个 agent 的 tool calling 逻辑有问题")).toBe("mixed");
  });

  it("should detect mixed with props", () => {
    expect(detectLanguageMix("帮我看看这个 props 传的对不对")).toBe("mixed");
  });
});
