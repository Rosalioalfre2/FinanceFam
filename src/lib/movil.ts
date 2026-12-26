import { getCurrentUser, type CurrentUser } from "@/src/lib/auth";
import type { Resultado } from "@/src/lib/avisos";

export const fallo = (error: string, status: number) => Response.json({ error }, { status });

/**
 * Ruta de la app movil: exige token Bearer. La cookie web no basta, asi otro sitio no puede
 * mandar peticiones a nombre del usuario (CSRF).
 */
export function conSesion<P>(fn: (user: CurrentUser, params: P, request: Request) => Promise<Response>) {
  return async (request: Request, context: { params: Promise<P> }): Promise<Response> => {
    const bearer = request.headers.get("authorization")?.startsWith("Bearer ");
    const user = bearer ? await getCurrentUser() : null;
    if (!user) return fallo("Sesión vencida. Vuelve a entrar.", 401);
    return fn(user, await context.params, request);
  };
}

/** Las acciones web reciben FormData: la app movil reusa las mismas validaciones. */
export function formulario(campos: Record<string, unknown>) {
  const fd = new FormData();
  for (const [clave, valor] of Object.entries(campos)) fd.set(clave, String(valor ?? ""));
  return fd;
}

export const respuesta = (r: Resultado) => (r?.error ? fallo(r.error, 400) : Response.json({ ok: true }));
