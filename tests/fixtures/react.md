---
title: React Hooks Guide
---

# React Hooks Guide

## useState

Use the `useState` hook to manage component state.

```tsx
const [count, setCount] = useState(0);
```

Pass props from the parent component to the child component.

## useEffect

The `useEffect` hook lets you perform side effects in function components.

```tsx
useEffect(() => {
  document.title = `You clicked ${count} times`;
}, [count]);
```

For more details, see the [React documentation](https://react.dev/reference/react/hooks).

## Virtual DOM

React uses a virtual DOM to efficiently update the real DOM. When state changes, React creates a new virtual DOM tree and compares it with the previous one.
