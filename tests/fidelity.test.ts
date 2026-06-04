import { describe, it, expect } from "vitest";
import { validateMarkdownFidelity, runFidelityCheck } from "../src/markdown/fidelityChecker.js";

describe("Markdown Fidelity Checker", () => {
  it("should detect missing inline code", () => {
    const source = "Run `npm install` to install dependencies.";
    const output = "运行 npm install 安装依赖。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain("inline code");
  });

  it("should pass when inline code is preserved", () => {
    const source = "Run `npm install` to install dependencies.";
    const output = "运行 `npm install` 安装依赖。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBe(0);
  });

  it("should detect missing code blocks", () => {
    const source = "Use this code:\n```js\nconsole.log('hello');\n```";
    const output = "使用这段代码：\nconsole.log('hello')";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.includes("fenced code block"))).toBe(true);
  });

  it("should pass when code blocks are preserved", () => {
    const source = "Use this code:\n```js\nconsole.log('hello');\n```";
    const output = "使用这段代码：\n```js\nconsole.log('hello');\n```";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBe(0);
  });

  it("should detect missing URLs", () => {
    const source = "Visit https://react.dev for docs.";
    const output = "访问 React 文档。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.includes("URL"))).toBe(true);
  });

  it("should pass when URLs are preserved", () => {
    const source = "Visit https://react.dev for docs.";
    const output = "访问 https://react.dev 获取文档。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBe(0);
  });

  it("should detect missing Markdown link URLs", () => {
    const source = "See [React](https://react.dev) for details.";
    const output = "查看 React 了解更多。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.includes("Markdown link URL"))).toBe(true);
  });

  it("should detect missing image paths", () => {
    const source = "![Logo](https://example.com/logo.png)";
    const output = "![Logo]()";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.includes("image path"))).toBe(true);
  });

  it("should detect missing MDX components", () => {
    const source = '<Alert type="warning">Be careful!</Alert>';
    const output = "注意！";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.includes("MDX component"))).toBe(true);
  });

  it("should handle source with no protected elements", () => {
    const source = "This is plain text.";
    const output = "这是纯文本。";

    const warnings = validateMarkdownFidelity(source, output);
    expect(warnings.length).toBe(0);
  });
});

describe("runFidelityCheck", () => {
  it("should return detailed results for each check", () => {
    const source = "Run `npm install` and visit https://example.com";
    const output = "运行 `npm install` 并访问 https://example.com";

    const results = runFidelityCheck(source, output);
    expect(results.length).toBeGreaterThan(0);

    const inlineCodeResult = results.find(r => r.check === "inline code");
    expect(inlineCodeResult).toBeDefined();
    expect(inlineCodeResult!.status).toBe("pass");
    expect(inlineCodeResult!.sourceCount).toBe(1);
  });

  it("should report fail status for missing elements", () => {
    const source = "Run `npm install`";
    const output = "运行 npm install";

    const results = runFidelityCheck(source, output);
    const inlineCodeResult = results.find(r => r.check === "inline code");
    expect(inlineCodeResult).toBeDefined();
    expect(inlineCodeResult!.status).toBe("fail");
    expect(inlineCodeResult!.missing.length).toBeGreaterThan(0);
  });

  it("should handle complex markdown", () => {
    const source = `# Title

Use \`useState\` hook.

\`\`\`tsx
const [state, setState] = useState(0);
\`\`\`

See [React](https://react.dev) for details.

![Logo](https://example.com/logo.png)`;

    const output = `# 标题

使用 \`useState\` Hook。

\`\`\`tsx
const [state, setState] = useState(0);
\`\`\`

查看 [React](https://react.dev) 了解更多。

![Logo](https://example.com/logo.png)`;

    const results = runFidelityCheck(source, output);
    const failedChecks = results.filter(r => r.status === "fail");
    expect(failedChecks.length).toBe(0);
  });
});
