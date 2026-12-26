import { revisarMovimientoAction } from "@/src/lib/actions/proyectos";
import { conSesion, formulario, respuesta } from "@/src/lib/movil";

export const POST = conSesion<{ id: string; movId: string }>(async (_user, { id, movId }, request) => {
  const body = (await request.json().catch(() => null)) as { estado?: unknown; montoCents?: unknown } | null;
  const campos = { proyectoId: id, id: movId, estado: body?.estado, montoCents: body?.montoCents };
  return respuesta(await revisarMovimientoAction(formulario(campos)));
});
