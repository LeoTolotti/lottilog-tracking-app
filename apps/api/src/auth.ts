import type { Request, RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

/** What the API keeps about the logged-in user, taken from the JWT. */
export interface AuthUser {
  id: number;
  name: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(user: AuthUser, secret: string): string {
  return jwt.sign({ id: user.id, name: user.name }, secret, { expiresIn: "7d" });
}

/**
 * `jwt.verify` only proves the token was signed with our secret; it returns
 * `string | JwtPayload`, so the payload's shape still has to be checked.
 */
function isAuthPayload(payload: string | JwtPayload): payload is JwtPayload & AuthUser {
  if (typeof payload === "string") return false;
  return (
    Number.isInteger(payload.id) &&
    typeof payload.name === "string" &&
    payload.name.length > 0
  );
}

/** Express middleware: requires a valid `Authorization: Bearer <token>`. */
export function requireAuth(secret: string): RequestHandler {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) {
      res.status(401).json({ error: "Missing token" });
      return;
    }
    let payload: string | JwtPayload;
    try {
      payload = jwt.verify(token, secret);
    } catch {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }
    if (!isAuthPayload(payload)) {
      res.status(401).json({ error: "Invalid token payload" });
      return;
    }
    req.user = { id: payload.id, name: payload.name };
    next();
  };
}

/** The user set by requireAuth. Only call it in routes behind that middleware. */
export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new Error("currentUser() used on a route without requireAuth");
  return req.user;
}
