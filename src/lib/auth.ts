import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "donato_secret_key_2026_super_secure_jwt";

export interface UserSessionPayload {
  userId: string;
  email: string;
  role: "DONOR" | "NGO" | "BENEFICIARY" | "ADMIN";
  name: string;
}

export function signToken(payload: UserSessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): UserSessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserSessionPayload;
  } catch (error) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Extracts and verifies the user session from the Authorization header or cookies.
 */
export async function getAuthenticatedUser(req: Request): Promise<UserSessionPayload | null> {
  try {
    // 1. Check Authorization header
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      return verifyToken(token);
    }

    // 2. Check cookies
    const cookieHeader = req.headers.get("cookie") || "";
    const tokenCookie = cookieHeader
      .split(";")
      .map(c => c.trim())
      .find(c => c.startsWith("donato-session-token="));

    if (tokenCookie) {
      const token = tokenCookie.split("=")[1];
      return verifyToken(decodeURIComponent(token));
    }
  } catch (e) {
    console.error("Auth verification error:", e);
  }
  return null;
}

/**
 * Check if the request has the required role.
 */
export function checkRole(session: UserSessionPayload | null, allowedRoles: string[]): boolean {
  if (!session) return false;
  return allowedRoles.includes(session.role);
}
