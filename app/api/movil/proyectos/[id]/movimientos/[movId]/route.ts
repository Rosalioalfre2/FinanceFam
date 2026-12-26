import { eliminarMovimientoAction } from "@/src/lib/actions/proyectos";
import { requireProyecto } from "@/src/lib/proyectos";
import { getMovimiento } from "@/src/lib/queries/proyectos";
import { puedeRetirar } from "@/src/lib/aprobacion";
import { conSesion, fallo, formulario, respuesta } from "@/src/lib/movil";

export const DELETE = conSesion<{ id: string; movId: string }>(async (user, { id, movId }) => {
  const { proyecto } = await requireProyecto(Number(id));
  const mov = Number.isInteger(Number(movId)) ? await getMovimiento(proyecto.id, Number(movId)) : null;
  if (!mov) return fallo("Movimiento no encontrado", 404);
  if (!puedeRetirar(mov, user.id)) return fallo("Solo puedes eliminar lo tuyo mientras no esté aprobado", 403);
  return respuesta(await eliminarMovimientoAction(formulario({ proyectoId: id, id: movId })));
});
