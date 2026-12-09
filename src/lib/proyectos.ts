import { notFound } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireUser, type CurrentUser } from "@/src/lib/auth";

export type Rol = "dueno" | "editor" | "lector";
const RANGO: Record<Rol, number> = { lector: 1, editor: 2, dueno: 3 };

export type AccesoProyecto = {
  user: CurrentUser;
  proyecto: NonNullable<Awaited<ReturnType<typeof getProyecto>>>;
  rol: Rol;
  puedeEditar: boolean;
  esDueno: boolean;
};

function getProyecto(id: number) {
  return db.orm.public.Proyecto.first({ id });
}

/**
 * Punto unico de autorizacion: toda pagina y accion de un proyecto pasa por aqui.
 * Sin membresia responde 404 (no revela que el proyecto existe).
 * `minimo` es el rol minimo requerido; si no alcanza lanza error.
 */
export async function requireProyecto(proyectoId: number, minimo: Rol = "lector"): Promise<AccesoProyecto> {
  const user = await requireUser();
  if (!Number.isInteger(proyectoId)) notFound();
  const [proyecto, miembro] = await Promise.all([
    getProyecto(proyectoId),
    db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
      .where((m) => m.userId.eq(user.id))
      .first(),
  ]);
  if (!proyecto || !miembro) notFound();
  const rol = miembro.rol as Rol;
  if (RANGO[rol] < RANGO[minimo]) throw new Error("No tienes permiso para esta accion");
  return { user, proyecto, rol, puedeEditar: RANGO[rol] >= RANGO.editor, esDueno: rol === "dueno" };
}

/** Proyectos del usuario con su rol, ordenados por nombre. */
export async function listProyectosDe(userId: number) {
  const membresias = await db.orm.public.MiembroProyecto.where((m) => m.userId.eq(userId)).all();
  if (membresias.length === 0) return [];
  const ids = membresias.map((m) => m.proyectoId);
  const proyectos = await db.orm.public.Proyecto.where((p) => p.id.in(ids)).all();
  const rolDe = new Map(membresias.map((m) => [m.proyectoId, m.rol as Rol]));
  return proyectos
    .map((p) => ({ ...p, rol: rolDe.get(p.id)! }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}
