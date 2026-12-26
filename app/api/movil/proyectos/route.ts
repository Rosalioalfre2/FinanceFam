import { listProyectosDe } from "@/src/lib/proyectos";
import { getTotales, listMontos } from "@/src/lib/queries/proyectos";
import { conSesion } from "@/src/lib/movil";

export const GET = conSesion(async (user) => {
  const proyectos = await listProyectosDe(user.id);
  const filas = await Promise.all(
    proyectos.map(async ({ id, nombre, emoji, rol }) => {
      const [totales, pendientes] = await Promise.all([getTotales(id), listMontos(id, { estado: "por_aprobar" })]);
      return { id, nombre, emoji, rol, porAprobar: pendientes.length, ...totales };
    }),
  );
  return Response.json(filas);
});
