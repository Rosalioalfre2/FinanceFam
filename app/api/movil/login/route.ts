import { db } from "@/src/prisma/db";
import { crearToken, verifyPassword } from "@/src/lib/auth";
import { rateLimit } from "@/src/lib/rateLimit";
import { fallo } from "@/src/lib/movil";

const INCORRECTO = "Usuario o contraseña incorrectos";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { username?: unknown; password?: unknown } | null;
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!username || username.length > 100) return fallo(INCORRECTO, 401);
  // por usuario y no por IP: X-Forwarded-For lo puede inventar el cliente
  if (!rateLimit(`movil-login:${username}`, 10, 15 * 60_000).ok) {
    return fallo("Demasiados intentos. Espera 15 minutos.", 429);
  }
  const user = await db.orm.public.User.first((u) => u.username.eq(username));
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) return fallo(INCORRECTO, 401);
  return Response.json({ token: crearToken(user.id), user: { id: user.id, name: user.name } });
}
