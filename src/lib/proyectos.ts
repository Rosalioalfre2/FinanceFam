import { notFound } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireUser, type CurrentUser } from "@/src/lib/auth";
import { listOrgsDe, rolEnOrg } from "@/src/lib/organizaciones";
import { Aviso } from "@/src/lib/avisos";

export type Rol = "dueno" | "aprobador" | "editor" | "lector";
const RANGO: Record<Rol, number> = { lector: 1, editor: 2, aprobador: 3, dueno: 4 };

export const tieneRol = (rol: Rol, minimo: Rol) => RANGO[rol] >= RANGO[minimo];

export type AccesoProyecto = {
  user: CurrentUser;
  proyecto: NonNullable<Awaited<ReturnType<typeof getProyecto>>>;
  rol: Rol;
  puedeEditar: boolean;
  puedeAprobar: boolean;
  esDueno: boolean;
};

function getProyecto(id: number) {
  return db.orm.public.Proyecto.first({ id });
}

/**
 * Punto unico de autorizacion: toda pagina y accion de un proyecto pasa por aqui.
 * El admin de la organizacion actua como dueno de todos sus proyectos; los demas necesitan
 * membresia en la organizacion y en el proyecto. Sin acceso responde 404 (no revela que existe).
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
  if (!proyecto) notFound();
  const rolOrg = await rolEnOrg(proyecto.organizacionId, user.id);
  const rol: Rol | null = rolOrg === "admin" ? "dueno" : rolOrg ? ((miembro?.rol as Rol) ?? null) : null;
  if (!rol) notFound();
  if (!tieneRol(rol, minimo)) throw new Aviso("No tienes permiso para esta acción");
  return {
    user,
    proyecto,
    rol,
    puedeEditar: tieneRol(rol, "editor"),
    puedeAprobar: tieneRol(rol, "aprobador"),
    esDueno: rol === "dueno",
  };
}

/** Proyectos visibles para el usuario con su rol, ordenados por nombre. */
export async function listProyectosDe(userId: number) {
  const [orgs, membresias] = await Promise.all([
    listOrgsDe(userId),
    db.orm.public.MiembroProyecto.where((m) => m.userId.eq(userId)).all(),
  ]);
  if (orgs.length === 0) return [];
  const rolOrg = new Map(orgs.map((o) => [o.id, o.rol]));
  const rolDe = new Map(membresias.map((m) => [m.proyectoId, m.rol as Rol]));
  const proyectos = await db.orm.public.Proyecto.where((p) => p.organizacionId.in([...rolOrg.keys()])).all();
  return proyectos
    .flatMap((p) => {
      const rol: Rol | undefined = rolOrg.get(p.organizacionId) === "admin" ? "dueno" : rolDe.get(p.id);
      return rol ? [{ ...p, rol }] : [];
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}
