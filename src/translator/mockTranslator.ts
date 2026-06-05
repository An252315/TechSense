import type { TranslateOptions, TranslateResult, Glossary, Domain, TermExplanation } from "../types.js";
import { BaseTranslator } from "./base.js";
import { extractTerms } from "../glossary/extractTerms.js";
import { detectLanguageMix } from "../context/detectLanguageMix.js";

interface MockEntry {
  translation: string;
  terms: TermExplanation[];
  beginnerExplanation?: string;
}

const mockDatabase: Record<string, MockEntry> = {
  "use the `usestate` hook to manage component state.": {
    translation: "使用 `useState` Hook 管理组件状态。",
    terms: [
      {
        term: "useState",
        explanation: "React 的状态 Hook，用于声明和更新组件状态。",
        reason: "React 专有 API，保留英文不翻译",
      },
      {
        term: "Hook",
        explanation: "React 中的一类特殊函数机制，通常保留英文，不翻译成「挂钩」。",
        reason: "React 核心概念，业界通用英文术语",
      },
      {
        term: "component state",
        translation: "组件状态",
        explanation: "组件内部状态，指组件自身维护、会随交互变化的数据。",
        reason: "前端开发通用概念",
      },
    ],
    beginnerExplanation:
      "在 React 中，函数组件本身不会记住数据。如果你想让组件「记住」一些信息（比如用户点了几次按钮），就需要用 useState。它就像给组件安了一个小记事本，可以存数据、改数据，数据一变界面就自动更新。",
  },
  "pass props from the parent component to the child component.": {
    translation: "将 props 从父组件传递给子组件。",
    terms: [
      {
        term: "props",
        explanation: "组件外部传入的数据，通常保留 props 或翻译为属性。",
        reason: "React/Vue 通用术语，保留英文",
      },
      {
        term: "parent component",
        translation: "父组件",
        explanation: "在组件树中处于上层的组件，可以向子组件传递数据。",
      },
      {
        term: "child component",
        translation: "子组件",
        explanation: "在组件树中处于下层的组件，从父组件接收数据。",
      },
    ],
    beginnerExplanation:
      "想象组件是一棵大树，上面的树枝（父组件）可以把养分（props）传给下面的小树枝（子组件）。子组件自己不能去拿，只能等父组件「递给」它。",
  },
  "the middleware intercepts the request before it reaches the route handler.": {
    translation: "中间件会在请求到达路由处理器之前拦截请求。",
    terms: [
      {
        term: "middleware",
        translation: "中间件",
        explanation: "中间件，请求进入核心业务逻辑前后的处理层。",
        reason: "后端开发通用概念",
      },
      {
        term: "route handler",
        translation: "路由处理器",
        explanation: "处理特定 URL 路径请求的函数。",
      },
    ],
    beginnerExplanation:
      "想象你去银行办业务，门口有个接待员（中间件）先检查你的证件、记录你的来访时间，然后才让你去柜台（路由处理器）办正事。中间件就是这个「接待员」，在请求到达真正处理它的地方之前，先做一些预处理。",
  },
  "the model has a context window of 128k tokens.": {
    translation: "该模型拥有 128K tokens 的上下文窗口。",
    terms: [
      {
        term: "context window",
        translation: "上下文窗口",
        explanation: "大模型一次能处理的最大 token 数量。",
        reason: "LLM 核心概念",
      },
      {
        term: "tokens",
        explanation: "大模型处理文本的基本单位，一个 token 可能是一个字、一个词或一个标点。",
        reason: "LLM 核心概念，保留英文",
      },
    ],
    beginnerExplanation:
      "大模型的「上下文窗口」就像它的短期记忆容量。128K tokens 大约能记住 10 万字左右的内容。超过这个长度，模型就会「忘掉」前面的内容。所以你跟 AI 对话太长，它可能会忘记你开头说的话。",
  },
  "create an embedding for each document chunk and store it in a vector database.": {
    translation: "为每个文档 chunk 创建 embedding，并将其存储到向量数据库中。",
    terms: [
      {
        term: "embedding",
        explanation: "将文本转化为数值向量的技术，用于语义搜索和相似度计算。",
        reason: "AI/ML 核心概念，保留英文",
      },
      {
        term: "chunk",
        explanation: "将长文档切分为较小段落的过程，便于检索和处理。",
        reason: "RAG 流程术语，保留英文",
      },
      {
        term: "vector database",
        translation: "向量数据库",
        explanation: "专门存储和检索向量的数据库，如 Pinecone、Milvus 等。",
      },
    ],
    beginnerExplanation:
      "RAG 的基本流程是：先把长文档切成小段（chunk），然后把每段文字转化成一组数字（embedding），这些数字代表了文字的「含义」。最后把这些数字存到专门的向量数据库里。之后用户提问时，系统就能快速找到最相关的文档段落。",
  },
  "the token is used to authenticate api requests.": {
    translation: "该 token 用于验证 API 请求的身份。",
    terms: [
      {
        term: "token",
        explanation: "身份令牌，用于验证用户或服务的身份，通常是一串加密字符串。",
        reason: "认证/授权语境下，token 指身份令牌",
      },
      {
        term: "authenticate",
        translation: "验证身份",
        explanation: "验证请求方的身份是否合法。",
      },
    ],
    beginnerExplanation:
      "token 在这里指的是「身份令牌」，就像一张门禁卡。每次你调用 API，都要带上这张「卡」，服务器验证这张卡是不是有效的，才能让你访问数据。",
  },
  "the jwt token expires after 24 hours.": {
    translation: "该 JWT token 将在 24 小时后过期。",
    terms: [
      {
        term: "JWT",
        explanation: "JSON Web Token，一种紧凑的身份令牌格式，常用于 Web 认证。",
        reason: "认证领域标准",
      },
      {
        term: "token",
        explanation: "身份令牌，JWT 格式的加密字符串，包含用户身份信息。",
        reason: "认证语境下指身份令牌",
      },
    ],
    beginnerExplanation:
      "JWT 就像一张有时间限制的通行证。服务器给你发一张通行证（token），上面写着你的身份和过期时间。24 小时内你可以用这张通行证访问资源，过期后就需要重新登录获取新的通行证。",
  },
  // ── Mixed Chinese-English inputs ──────────────────────────────────────────
  "这个 component 的 state 怎么用 hook 管理？": {
    translation: "这个组件的状态怎么用 Hook 管理？",
    terms: [
      {
        term: "component",
        translation: "组件",
        explanation: "应用中的可复用 UI 单元。",
      },
      {
        term: "state",
        translation: "状态",
        explanation: "组件内部维护的、会随交互变化的数据。",
      },
      {
        term: "Hook",
        explanation: "React 中的一类特殊函数机制，通常保留英文 Hook。",
        reason: "React 核心概念",
      },
    ],
    beginnerExplanation:
      "组件（component）就像一个积木块，状态（state）是积木块内部的数据。Hook 是 React 提供的工具，让你在函数组件里管理这些数据。",
  },
  "帮我看看这个 middleware 是不是没处理 token 验证？": {
    translation: "帮我看看这个中间件是不是没处理 token 验证？",
    terms: [
      {
        term: "middleware",
        translation: "中间件",
        explanation: "请求进入核心业务逻辑前后的处理层。",
      },
      {
        term: "token",
        translation: "令牌",
        explanation: "身份令牌，用于验证用户身份。",
        reason: "认证语境下指身份令牌",
      },
    ],
    beginnerExplanation:
      "中间件（middleware）像门卫，请求进来时先过门卫这一关。token 验证就是检查来访者有没有合法的「通行证」。",
  },
  "RAG 的 embedding 和 chunk 怎么配合使用？": {
    translation: "RAG 的 embedding 和 chunk 怎么配合使用？",
    terms: [
      {
        term: "RAG",
        explanation: "Retrieval-Augmented Generation，检索增强生成。",
      },
      {
        term: "embedding",
        explanation: "将文本转化为数值向量的技术。",
        reason: "AI 核心概念，保留英文",
      },
      {
        term: "chunk",
        explanation: "将长文档切分为较小段落的过程。",
        reason: "RAG 流程术语，保留英文",
      },
    ],
    beginnerExplanation:
      "先把文档切成小段（chunk），再把每段变成一组数字（embedding），这样搜索时就能快速找到最相关的内容。",
  },
  "这个 Docker container 的 volume 挂载路径对吗？": {
    translation: "这个 Docker 容器的 volume 挂载路径对吗？",
    terms: [
      {
        term: "container",
        translation: "容器",
        explanation: "Docker 运行应用的隔离环境。",
      },
      {
        term: "volume",
        explanation: "Docker 中用于持久化数据的存储卷。",
        reason: "Docker 术语，保留英文",
      },
    ],
    beginnerExplanation:
      "容器（container）像一个独立的小房间，volume 是房间里的「储物柜」，数据存在里面不会因为房间关闭而丢失。",
  },
  "git commit 之前要不要先 stash 一下？": {
    translation: "git commit 之前要不要先 stash 一下？",
    terms: [
      {
        term: "commit",
        translation: "提交",
        explanation: "将暂存区的更改保存到本地仓库。",
      },
      {
        term: "stash",
        explanation: "Git 中临时保存未提交更改的功能。",
        reason: "Git 命令，保留英文",
      },
    ],
    beginnerExplanation:
      "commit 是「保存进度」，stash 是「临时存档」。如果你改了一半还没准备好提交，可以先 stash 存起来，等忙完再恢复。",
  },
};

/**
 * Determine token meaning based on domain context.
 */
function getTokenExplanation(domain: Domain): TermExplanation {
  if (domain === "llm" || domain === "rag") {
    return {
      term: "token",
      explanation: "大模型处理文本的基本单位，一个 token 可能是一个字、一个词或一个标点。",
      reason: "LLM 语境下，token 指文本切分单位",
    };
  }

  if (domain === "auth" || domain === "backend") {
    return {
      term: "token",
      translation: "令牌",
      explanation: "身份令牌，用于验证用户或服务的身份，通常是一串加密字符串。",
      reason: "认证语境下，token 指身份令牌",
    };
  }

  return {
    term: "token",
    explanation: "根据语境可能指身份令牌（认证）或文本切分单位（LLM）。",
    reason: "需根据上下文判断含义",
  };
}

export class MockTranslator extends BaseTranslator {
  async translate(
    text: string,
    options: TranslateOptions,
    glossary: Glossary,
    domain: Domain
  ): Promise<TranslateResult> {
    const normalizedInput = text.trim().toLowerCase();

    // Check for exact match in mock database
    for (const [key, value] of Object.entries(mockDatabase)) {
      if (normalizedInput.includes(key) || key.includes(normalizedInput)) {
        // For token-related entries, update explanation based on domain
        if (key.includes("token") && domain === "llm") {
          return {
            source: text,
            translation: value.translation,
            domain,
            terms: value.terms.map(t =>
              t.term.toLowerCase() === "token"
                ? getTokenExplanation(domain)
                : t
            ),
            beginnerExplanation: value.beginnerExplanation,
          };
        }
        return {
          source: text,
          translation: value.translation,
          domain,
          terms: value.terms,
          beginnerExplanation: value.beginnerExplanation,
        };
      }
    }

    // Fallback: use glossary to produce a basic translation
    const terms = extractTerms(text, glossary);
    const inputLang = detectLanguageMix(text);
    let translation = text;

    // Apply glossary translations
    for (const [en, zh] of Object.entries(glossary.translate)) {
      const regex = new RegExp(`\\b${en}\\b`, "gi");
      translation = translation.replace(regex, zh);
    }

    // If text contains "token" and domain is auth/backend, add token explanation
    if (normalizedInput.includes("token") && (domain === "auth" || domain === "backend")) {
      const tokenExplanation = getTokenExplanation(domain);
      if (!terms.find(t => t.term.toLowerCase() === "token")) {
        terms.push(tokenExplanation);
      }
    }

    // For mixed input, preserve the existing Chinese and note it's mixed
    const beginnerExplanation = options.mode === "beginner"
      ? inputLang === "mixed"
        ? `这是一段中英混合的技术文本。以下是关键术语：${terms.map(t => t.term).join("、")}。已有的中文表达保持不变。`
        : `这是一段关于 ${domain} 的技术文本。以下是关键术语：${terms.map(t => t.term).join("、")}。`
      : undefined;

    return {
      source: text,
      translation,
      domain,
      terms,
      beginnerExplanation,
    };
  }
}
