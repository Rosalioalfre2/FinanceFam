import { createHmac, timingSafeEqual } from "node:crypto";

// Enlace publico de un corte: "<id>.<firma>". Sin columna en la base; no se puede adivinar el de otro corte.
// shortcut: no se revoca uno solo (cambiar AUTH_SECRET los anula todos); agregar token en Corte si hace falta.
function firma(corteId: number) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET no esta configurado");
  return createHmac("sha256", secret).update(`corte-publico:${corteId}`).digest("base64url");
}

export const rutaPublicaCorte = (corteId: number) => `/publico/cortes/${corteId}.${firma(corteId)}`;

/** Id del corte si la firma es valida; si no, null. */
export function corteDeToken(token: string): number | null {
  const [id, sig, extra] = token.split(".");
  if (!sig || extra !== undefined || !/^[1-9]\d{0,8}$/.test(id!)) return null;
  const esperada = Buffer.from(firma(Number(id)));
  const recibida = Buffer.from(sig);
  return recibida.length === esperada.length && timingSafeEqual(recibida, esperada) ? Number(id) : null;
}
