# TechSense Eval Results

## Current Results

### Mock Provider

| Field | Value |
|-------|-------|
| Provider | mock |
| Date | 2026-06-04 |
| Model | N/A (mock translator) |
| Cases | 44 |
| Passed | 44 |
| Failed | 0 |
| Notes | All 10 domains pass; polysemous word handling verified |

```
$ npm run eval:mock

TechSense Eval Harness
Provider: mock

Loaded 44 eval cases

✓ Use the `useState` hook to manage component state.
✓ Pass props from the parent component to the child component.
✓ The `useEffect` hook lets you perform side effects in function components.
✓ Render the component using JSX syntax.
✓ The virtual DOM is an in-memory representation of the real DOM.
✓ Use `useContext` to share state across components without prop drilling.
✓ Use `ref` to create a reactive reference in Vue 3.
✓ The `computed` property automatically tracks its reactive dependencies.
✓ Use `v-model` for two-way data binding on form inputs.
✓ The middleware intercepts the request before it reaches the route handler.
✓ Configure the Express server to listen on port 3000.
✓ Send a JSON response with the appropriate HTTP status code.
✓ The API endpoint returns a list of users.
✓ The token is used to authenticate API requests.
✓ The JWT token expires after 24 hours.
✓ Implement OAuth 2.0 for third-party authentication.
✓ The session stores the user's authentication state.
✓ Build a Docker image using a multi-stage Dockerfile.
✓ Use Docker Compose to define multi-container applications.
✓ Mount a volume to persist data beyond the container lifecycle.
✓ Create a Docker network for inter-container communication.
✓ Create a new branch and commit your changes.
✓ Rebase your feature branch onto the latest main branch.
✓ Merge the pull request after code review.
✓ Clone the repository and install dependencies.
✓ The model has a context window of 128K tokens.
✓ Fine-tune the model on a custom dataset for better performance.
✓ Use a system prompt to guide the model's behavior.
✓ The inference latency depends on the model size and hardware.
✓ Create an embedding for each document chunk and store it in a vector database.
✓ Use retrieval-augmented generation to answer questions from your knowledge base.
✓ Split the document into chunks of 512 tokens with overlap.
✓ The agent uses tool calling to interact with external APIs.
✓ Implement a planning mechanism for multi-step task execution.
✓ The agent maintains memory across conversation turns.
✓ Install dependencies from `requirements.txt` using pip.
✓ Use Django to build a web application.
✓ Set the state to trigger a re-render.
✓ The container exposes port 8080 to the host.
✓ Commit your changes with a descriptive message.
✓ The branch has diverged from main.
✓ Pull the latest image from the registry.
✓ The context window determines how much text the model can process.
✓ Each chunk of the document is embedded separately.

────────────────────────────────────────────────────────────
Results: 44 passed, 0 failed, 44 total
```

---

### Real API Results

<!-- Fill in after running with real API -->

| Field | Value |
|-------|-------|
| Provider | openai-compatible |
| Date | - |
| Model | - |
| Cases | 44 |
| Passed | - |
| Failed | - |
| Notes | - |

To run:

```bash
export TECHSENSE_BASE_URL=https://api.openai.com/v1
export TECHSENSE_API_KEY=sk-xxx
export TECHSENSE_MODEL=gpt-4o-mini

npm run eval:real
```

---

## Domain Coverage

| Domain | Cases | Description |
|--------|-------|-------------|
| React | 6 | useState, useEffect, JSX, virtual DOM, useContext |
| Vue | 3 | ref, computed, v-model |
| Backend | 4 | middleware, Express, JSON response, API endpoint |
| Auth | 4 | token (identity), JWT, OAuth, session |
| Docker | 4 | Dockerfile, Compose, volume, network |
| Git | 4 | branch, commit, rebase, merge, repository |
| LLM | 4 | context window, fine-tune, prompt, inference |
| RAG | 3 | embedding, chunk, retrieval |
| Agent | 3 | tool calling, planning, memory |
| Python | 2 | pip, requirements.txt, Django |
| Cross-domain | 7 | Polysemous words: state, container, commit, branch, image, context, chunk |

## Polysemous Word Coverage

| Word | Wrong translation | Correct handling |
|------|------------------|-----------------|
| hook | 挂钩 | Hook (React concept) |
| props | 道具 | props (component input) |
| state | 国家 | state (component state) |
| token | 代币 | token (identity credential / text unit) |
| image | 图像 | image (container image) |
| container | 集装箱 | 容器 (Docker container) |
| commit | 承诺 | 提交 (Git commit) |
| branch | 树枝 | 分支 (Git branch) |
| context | - | 上下文 (LLM context window) |
| chunk | - | chunk (RAG document chunk) |
