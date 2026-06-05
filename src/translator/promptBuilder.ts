import type { OutputMode, Domain, Glossary, TranslateOptions, InputLanguage } from "../types.js";
import { getDomainLabel } from "../context/detectFramework.js";

/**
 * Get domain-specific token instruction.
 */
function getTokenInstruction(domain: Domain): string {
  if (domain === "llm" || domain === "rag") {
    return "- token 在 LLM/AI 语境下指「文本切分单位」，不要翻译成「代币」或「令牌」";
  }
  if (domain === "auth" || domain === "backend") {
    return "- token 在认证/授权语境下指「身份令牌」，可以翻译为「令牌」";
  }
  return "- token 需根据语境判断：LLM 语境指文本切分单位，认证语境指身份令牌";
}

export function buildSystemPrompt(domain: Domain, glossary: Glossary, mode: OutputMode, inputLanguage: InputLanguage = "english"): string {
  const domainLabel = getDomainLabel(domain);

  const preserveTerms = glossary.preserve.join(", ");
  const translateEntries = Object.entries(glossary.translate)
    .map(([en, zh]) => `${en} → ${zh}`)
    .join("\n");
  const explainEntries = Object.entries(glossary.explain)
    .map(([term, desc]) => `- ${term}: ${desc}`)
    .join("\n");

  const tokenInstruction = getTokenInstruction(domain);

  return `你是一个面向中文开发者的技术语境翻译器。

## 目标用户
中文开发者（中高级），熟悉编程概念但希望看到自然的中文技术表达。

## 当前技术领域
${domainLabel}

## 核心规则

1. **保留代码元素**：所有 inline code、code block、变量名、函数名、包名、文件路径、URL、命令必须原样保留，不得翻译。
2. **术语翻译**：以下术语应翻译为对应的中文：
${translateEntries}

3. **术语保留**：以下术语保留英文，不翻译：
${preserveTerms}

4. **术语解释**：以下术语需要特别注意：
${explainEntries}

5. **禁止错误翻译**：
   - 不要把 Hook 翻译成"挂钩"
   - 不要把 props 翻译成"道具"
   - 不要把 state 翻译成"国家"
   - 不要把 render 翻译成"使成为"
   - 不要把 component 翻译成"零件"
   ${tokenInstruction}

6. **输出风格**：
   - 翻译要自然流畅，符合中文开发者阅读习惯
   - 不要逐字翻译，要意译
   - 保持技术准确性
   - 不要编造无关解释
${getMixedInputRules(inputLanguage)}

## 输出模式
${getModeInstruction(mode)}

## 输出格式
请输出合法 JSON，格式如下：
{
  "translation": "翻译后的中文文本",
  "terms": [
    {
      "term": "英文术语",
      "translation": "中文翻译（如果有）",
      "explanation": "术语解释",
      "reason": "为什么这样翻译/不翻译"
    }
  ]${mode === "beginner" ? ',\n  "beginnerExplanation": "面向初学者的通俗解释"' : ""}
}`;
}

/**
 * Get mixed Chinese-English input handling rules.
 */
function getMixedInputRules(inputLanguage: InputLanguage): string {
  if (inputLanguage === "mixed") {
    return `
7. **中英混合输入处理**：
   - 输入是中文开发者常见的中英混合表达，不要把整句改写成僵硬的书面语
   - 保留已有的自然中文表达，不要重复解释
   - 翻译英文技术片段为中文术语（如 hook → Hook，component → 组件）
   - 统一术语风格：如果输入中已有中文术语，沿用；如果用英文，按术语表翻译
   - 代码、inline code、命令、路径仍然保护不翻译
   - 输出风格应像中文开发者的技术笔记，不像机器翻译`;
  }

  if (inputLanguage === "chinese") {
    return `
7. **纯中文输入处理**：
   - 输入已是中文，主要是术语统一和润色
   - 确保技术术语使用业界通用表达
   - 不要过度翻译或改变表达风格`;
  }

  return "";
}

function getModeInstruction(mode: OutputMode): string {
  switch (mode) {
    case "clean":
      return "只输出自然的中文译文，不附加任何解释。terms 数组可以为空。";
    case "explain":
      return "输出译文，并在 terms 数组中列出关键技术术语的翻译和解释。";
    case "beginner":
      return "输出译文，在 terms 数组中列出术语解释，并在 beginnerExplanation 中用通俗语言重新解释整段内容，让初学者也能理解。";
  }
}

export function buildUserPrompt(text: string): string {
  return `请翻译以下技术文本：

${text}`;
}
