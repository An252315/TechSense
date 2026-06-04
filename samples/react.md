# React Component Patterns

## Managing State with Hooks

React provides several built-in hooks for managing component state and side effects. The most commonly used is `useState`, which lets you add state to functional components.

```tsx
import { useState, useEffect } from "react";

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setLoading(false);
      });
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  return <div>{user?.name}</div>;
}
```

## Props and Component Composition

Components receive data through props. The parent component passes props down to child components, creating a unidirectional data flow.

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function App() {
  return (
    <Card title="Welcome">
      <p>This is the card content.</p>
    </Card>
  );
}
```

## Context for Shared State

When multiple components need access to the same data, use `createContext` to avoid prop drilling.

```tsx
const ThemeContext = createContext("light");

function ThemedButton() {
  const theme = useContext(ThemeContext);
  return <button className={`btn-${theme}`}>Click me</button>;
}
```

## Performance with useMemo

Use `useMemo` to memoize expensive computations and `useCallback` to memoize callback functions passed to child components.

For more details, see the [React documentation](https://react.dev/reference/react).
