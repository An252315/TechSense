import { writeFileContent, fileExists } from "../utils/fs.js";

const GLOSSARY_TEMPLATE = `# TechSense 技术语境翻译术语表
# 此文件定义了翻译时的术语处理规则

# 保留不翻译的术语（通常是品牌名、API 名等）
preserve:
  - React
  - Vue
  - Docker
  - Kubernetes
  - TypeScript
  - JavaScript
  - API
  - SDK
  - CLI
  - Hook
  - useState
  - useEffect
  - props
  - token
  - RAG
  - Agent

# 需要翻译的术语（英文 → 中文）
translate:
  component: 组件
  render: 渲染
  repository: 仓库
  branch: 分支
  commit: 提交
  deployment: 部署
  dependency: 依赖
  package: 包
  environment variable: 环境变量
  configuration: 配置
  authentication: 认证
  authorization: 授权
  middleware: 中间件

# 术语解释（用于 explain 和 beginner 模式）
explain:
  hook: React 中的一类特殊函数机制，通常保留英文 Hook，不翻译成"挂钩"。
  state: 在前端语境下通常指组件状态，不是国家，也不是普通状态描述。
  props: 组件外部传入的数据，通常保留 props 或翻译为属性。
  middleware: 中间件，请求进入核心业务逻辑前后的处理层。
  token: 根据语境可能指身份令牌，也可能指大模型文本切分单位。
  context: 在 LLM 中通常指上下文；在 React 中可能指 Context 机制。
`;

/**
 * Initialize a glossary file.
 */
export async function handleGlossaryInit(options: { output?: string }): Promise<void> {
  const outputPath = options.output ?? "tech-glossary.yaml";
  const exists = await fileExists(outputPath);

  if (exists) {
    console.log(`⚠️  文件 ${outputPath} 已存在，跳过初始化。`);
    console.log(`   如需重新创建，请先删除该文件。`);
    return;
  }

  await writeFileContent(outputPath, GLOSSARY_TEMPLATE);
  console.log(`✅ 术语表已创建：${outputPath}`);
  console.log(`   请根据项目需要编辑术语定义。`);
}
