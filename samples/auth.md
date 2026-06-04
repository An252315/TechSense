# Authentication and Authorization in Web APIs

## Token-Based Authentication

Modern APIs use token-based authentication instead of session cookies. The client sends credentials to a login endpoint, receives a token, and includes it in subsequent requests.

```typescript
// Login and store token
const response = await fetch("/api/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const { token } = await response.json();
localStorage.setItem("auth_token", token);

// Use token in subsequent requests
const data = await fetch("/api/profile", {
  headers: { Authorization: `Bearer ${token}` },
});
```

## JWT (JSON Web Tokens)

JWT is a popular token format that contains encoded claims. A JWT consists of three parts: header, payload, and signature.

```typescript
import jwt from "jsonwebtoken";

// Generate a token
const token = jwt.sign(
  { userId: user.id, role: "admin" },
  process.env.JWT_SECRET!,
  { expiresIn: "24h" }
);

// Verify a token
const decoded = jwt.verify(token, process.env.JWT_SECRET!);
```

The token expires after the specified duration. The server must validate the token on every request and reject expired or tampered tokens.

## OAuth 2.0

OAuth 2.0 delegates authentication to a third-party provider (Google, GitHub, etc.). The flow involves:

1. Redirect user to the provider's authorization page
2. User grants permission
3. Provider redirects back with an authorization code
4. Exchange the code for an access token

```typescript
// OAuth callback handler
app.get("/auth/callback", async (req, res) => {
  const { code } = req.query;
  const tokenResponse = await fetch("https://provider.com/oauth/token", {
    method: "POST",
    body: JSON.stringify({
      code,
      client_id: process.env.OAUTH_CLIENT_ID,
      client_secret: process.env.OAUTH_CLIENT_SECRET,
      redirect_uri: "https://myapp.com/auth/callback",
    }),
  });
  const { access_token } = await tokenResponse.json();
});
```

## Role-Based Access Control

Authorization determines what a user can do. Implement role-based access control (RBAC) with middleware:

```typescript
function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}

app.delete("/api/users/:id", requireRole("admin"), deleteUser);
```

## Session Management

For server-side sessions, store session data in a database or Redis. Set appropriate cookie properties:

```typescript
app.use(session({
  secret: process.env.SESSION_SECRET!,
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));
```

For more details, see the [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
