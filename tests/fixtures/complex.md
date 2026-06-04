---
title: Full-Stack Authentication Guide
description: A comprehensive guide to authentication in modern web applications
author: TechSense
date: 2026-01-15
---

# Full-Stack Authentication Guide

## Introduction

This guide covers authentication patterns for modern web applications using `JWT` tokens and middleware.

## Frontend Setup

### React Component

```tsx
import { useState } from "react";
import { AuthProvider, useAuth } from "./auth-context";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login({ email, password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Loading..." : "Login"}
      </button>
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
}
```

## Backend Setup

### Express Middleware

Create the authentication middleware in `src/middleware/auth.ts`:

```typescript
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AuthRequest extends Request {
  user?: jwt.JwtPayload;
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};
```

### Route Handler

```typescript
import express from "express";
import { authenticate } from "./middleware/auth";

const router = express.Router();

// Protected route
router.get("/api/profile", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// Public route
router.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  // Validate credentials
  const user = await validateUser(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Generate JWT token
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: "24h" }
  );

  res.json({ token, user: { id: user.id, email: user.email } });
});
```

## API Configuration

Configure your API client to include the token in all requests:

```typescript
const apiClient = axios.create({
  baseURL: "https://api.example.com",
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Environment Variables

Create a `.env` file with the following variables:

```bash
JWT_SECRET=your-secret-key-here
API_BASE_URL=https://api.example.com
DATABASE_URL=postgresql://user:pass@localhost:5432/mydb
```

## Docker Setup

Use Docker Compose for the full stack:

```yaml
version: "3.8"
services:
  api:
    build: ./api
    ports:
      - "3000:3000"
    environment:
      - JWT_SECRET=${JWT_SECRET}
      - DATABASE_URL=${DATABASE_URL}

  frontend:
    build: ./frontend
    ports:
      - "3001:3001"
    depends_on:
      - api

  db:
    image: postgres:15
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=${DB_PASSWORD}

volumes:
  pgdata:
```

## Links and Resources

- [JWT Official Website](https://jwt.io/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- See the [backend repository](https://github.com/example/auth-backend) for the full code.

## Image

![Authentication Flow](https://example.com/images/auth-flow.png)

## MDX Component

<Alert type="warning">
  Never store JWT tokens in localStorage for production applications. Use httpOnly cookies instead.
</Alert>

## Summary

The `JWT` token is used to authenticate API requests. The middleware validates the token before the request reaches the route handler. This pattern ensures that only authenticated users can access protected resources.

For more information, visit https://jwt.io/introduction or check the `README.md` file in the repository.
