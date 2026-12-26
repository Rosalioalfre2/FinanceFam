import { crearMovimientoAction } from "@/src/lib/actions/proyectos";
import { conSesion, fallo, respuesta } from "@/src/lib/movil";

export const POST = conSesion<{ id: string }>(async (_user, { id }, request) => {
  const formData = await request.formData().catch(() => null);
  if (!formData) return fallo("Solicitud inválida", 400);
  formData.set("proyectoId", id); // manda la URL, no el cuerpo
  return respuesta(await crearMovimientoAction(formData));
});
