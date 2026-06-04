---
title: Markdown Test
---

# Markdown Protection Test

This file tests that Markdown elements are preserved during translation.

## Inline Code

Run `npm install` and then call `createRoot()` in `src/main.tsx`.

Use `useState` to manage state and `useEffect` for side effects.

## Code Blocks

```tsx
import { createRoot } from "react-dom/client";
import App from "./App";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
```

## Links

See the [React documentation](https://react.dev) for more details.

Visit https://github.com/facebook/react for the source code.

## Images

![React Logo](https://react.dev/logo.svg)

## Lists

- Install Node.js from https://nodejs.org
- Run `npm create vite@latest` to scaffold the project
- Use `git init` to initialize the repository

## Blockquotes

> React is a JavaScript library for building user interfaces.
> It uses a virtual DOM for efficient updates.

## Mixed Content

The `useEffect` hook in React (see https://react.dev/reference/react/useEffect) lets you synchronize with external systems. Call `fetch("/api/data")` inside the effect.
