import { describe, it, expect } from "vitest";
import { protectMarkdown, restoreMarkdown } from "../src/markdown/protectMarkdown.js";
import { parseMarkdown, reconstructMarkdown } from "../src/markdown/parseMarkdown.js";
import { segmentMarkdown } from "../src/markdown/segmentMarkdown.js";
import { validateMarkdownFidelity } from "../src/markdown/fidelityChecker.js";
import { translateMarkdown } from "../src/commands/translate.js";

describe("Markdown protection", () => {
  it("should protect inline code", () => {
    const input = "Run `npm install` to install dependencies.";
    const { text, segments } = protectMarkdown(input);
    expect(text).not.toContain("`npm install`");
    expect(segments.size).toBe(1);

    const restored = restoreMarkdown(text, segments);
    expect(restored).toBe(input);
  });

  it("should protect fenced code blocks", () => {
    const input = "Use this:\n```js\nconsole.log('hello');\n```\nDone.";
    const { text, segments } = protectMarkdown(input);
    expect(text).not.toContain("console.log");

    const restored = restoreMarkdown(text, segments);
    expect(restored).toBe(input);
  });

  it("should protect URLs", () => {
    const input = "Visit https://react.dev for docs.";
    const { text, segments } = protectMarkdown(input);
    expect(text).not.toContain("https://react.dev");

    const restored = restoreMarkdown(text, segments);
    expect(restored).toBe(input);
  });

  it("should protect markdown link URLs", () => {
    const input = "See [React](https://react.dev) for details.";
    const { text, segments } = protectMarkdown(input);
    // The URL should be protected but link text should remain
    expect(text).toContain("React");
    expect(text).not.toContain("https://react.dev");

    const restored = restoreMarkdown(text, segments);
    expect(restored).toBe(input);
  });

  it("should protect image paths", () => {
    const input = "![Logo](https://example.com/logo.png)";
    const { text, segments } = protectMarkdown(input);
    expect(text).not.toContain("https://example.com/logo.png");

    const restored = restoreMarkdown(text, segments);
    expect(restored).toBe(input);
  });
});

describe("Markdown parsing", () => {
  it("should parse frontmatter", () => {
    const input = "---\ntitle: Test\n---\n# Hello";
    const { frontmatter, content, data } = parseMarkdown(input);
    expect(data.title).toBe("Test");
    expect(content).toContain("# Hello");
  });

  it("should handle content without frontmatter", () => {
    const input = "# Hello\n\nWorld";
    const { frontmatter, content } = parseMarkdown(input);
    expect(frontmatter).toBe("");
    expect(content).toContain("# Hello");
  });

  it("should reconstruct markdown", () => {
    const frontmatter = "---\ntitle: Test\n---\n";
    const content = "# Hello\n\nWorld";
    const result = reconstructMarkdown(frontmatter, content);
    expect(result).toContain("---");
    expect(result).toContain("# Hello");
  });
});

describe("Markdown segmentation", () => {
  it("should segment headings", () => {
    const content = "# Title\n\nSome text\n\n## Subtitle";
    const segments = segmentMarkdown(content);
    const headings = segments.filter(s => s.type === "heading");
    expect(headings.length).toBe(2);
  });

  it("should segment code blocks", () => {
    const content = "Text\n\n```js\ncode\n```\n\nMore text";
    const segments = segmentMarkdown(content);
    const codeBlocks = segments.filter(s => s.type === "code");
    expect(codeBlocks.length).toBe(1);
  });

  it("should segment lists", () => {
    const content = "Text\n\n- Item 1\n- Item 2\n\nMore text";
    const segments = segmentMarkdown(content);
    const lists = segments.filter(s => s.type === "list");
    expect(lists.length).toBe(1);
  });
});

describe("Frontmatter fidelity", () => {
  it("should preserve date exactly", () => {
    const raw = "---\ntitle: Test\ndate: 2026-01-15\n---\n\n# Hello";
    const { frontmatter } = parseMarkdown(raw);
    expect(frontmatter).toBe("---\ntitle: Test\ndate: 2026-01-15\n---\n");
  });

  it("should preserve quoted strings exactly", () => {
    const raw = "---\ntitle: \"Hello World\"\ndescription: 'A test'\n---\n\n# Content";
    const { frontmatter } = parseMarkdown(raw);
    expect(frontmatter).toContain('title: "Hello World"');
    expect(frontmatter).toContain("description: 'A test'");
  });

  it("should preserve array values exactly", () => {
    const raw = "---\ntags:\n  - react\n  - typescript\n---\n\n# Content";
    const { frontmatter } = parseMarkdown(raw);
    expect(frontmatter).toContain("tags:");
    expect(frontmatter).toContain("  - react");
    expect(frontmatter).toContain("  - typescript");
  });

  it("should preserve indentation exactly", () => {
    const raw = "---\ntitle: Test\nnested:\n  key: value\n  deep:\n    item: 1\n---\n\n# Content";
    const { frontmatter } = parseMarkdown(raw);
    expect(frontmatter).toContain("  key: value");
    expect(frontmatter).toContain("    item: 1");
  });

  it("should reconstruct with exact frontmatter", () => {
    const raw = "---\ntitle: Test\ndate: 2026-01-15\n---\n\n# Hello\n\nWorld";
    const { frontmatter, content } = parseMarkdown(raw);
    const output = reconstructMarkdown(frontmatter, content);
    // Frontmatter should be byte-identical
    expect(output.startsWith("---\ntitle: Test\ndate: 2026-01-15\n---\n")).toBe(true);
  });

  it("should handle no frontmatter", () => {
    const raw = "# Hello\n\nWorld";
    const { frontmatter, content } = parseMarkdown(raw);
    expect(frontmatter).toBe("");
    expect(content).toContain("# Hello");
  });
});

describe("Complex.md fidelity (integration)", () => {
  it("should produce 0 fidelity warnings when translating complex.md", async () => {
    const { fidelityWarnings } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    expect(fidelityWarnings).toEqual([]);
  });

  it("should preserve code blocks in complex.md output", async () => {
    const { output } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    // Check code blocks are preserved
    expect(output).toContain("```tsx");
    expect(output).toContain("```typescript");
    expect(output).toContain("```bash");
    expect(output).toContain("```yaml");
    expect(output).toContain("import { useState } from \"react\"");
    expect(output).toContain("const router = express.Router()");
  });

  it("should preserve inline code in complex.md output", async () => {
    const { output } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    expect(output).toContain("`JWT`");
    expect(output).toContain("`src/middleware/auth.ts`");
    expect(output).toContain("`.env`");
    expect(output).toContain("`README.md`");
  });

  it("should preserve URLs in complex.md output", async () => {
    const { output } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    expect(output).toContain("https://jwt.io/");
    expect(output).toContain("https://expressjs.com/en/advanced/best-practice-security.html");
    expect(output).toContain("https://example.com/images/auth-flow.png");
    expect(output).toContain("https://jwt.io/introduction");
  });

  it("should preserve MDX components in complex.md output", async () => {
    const { output } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    expect(output).toContain("<Alert type=\"warning\">");
    expect(output).toContain("</Alert>");
  });

  it("should preserve frontmatter exactly in complex.md output", async () => {
    const { output } = await translateMarkdown(
      "tests/fixtures/complex.md",
      { provider: "mock" }
    );
    expect(output).toContain("date: 2026-01-15");
    expect(output).toContain("title: Full-Stack Authentication Guide");
  });
});
