import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/src/prisma/db";

export { hashPassword, verifyPassword } from "@/src/lib/password";

export const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET no esta configurado");
  return secret;
}

type SessionPayload = { userId: number; exp: number };

function sign(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", authSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token: string): SessionPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", authSecret()).update(body).digest("base64url");
  if (expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return null;
  }
  const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
  if (payload.exp < Date.now()) return null;
  return payload;
}

export function hasValidSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  return verify(token) !== null;
}

export async function createSession(userId: number) {
  const token = sign({ userId, exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export type CurrentUser = {
  id: number;
  username: string;
  name: string;
  isAdmin: boolean;
  accessTacuba: boolean;
  accessCasa: boolean;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verify(token);
  if (!payload) return null;
  const user = await db.orm.public.User.first({ id: payload.userId });
  if (!user || !user.active) return null;
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    isAdmin: user.isAdmin,
    accessTacuba: user.accessTacuba,
    accessCasa: user.accessCasa,
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("No autenticado");
  return user;
}

export async function requireTacubaAccess(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.accessTacuba) throw new Error("No tienes acceso a Tacuba");
  return user;
}

export async function requireCasaAccess(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.accessCasa) throw new Error("No tienes acceso a Casa");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.isAdmin) throw new Error("No tienes acceso de administrador");
  return user;
}
