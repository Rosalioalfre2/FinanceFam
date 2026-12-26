import { notFound } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/src/lib/auth";

export type RolOrg = "admin" | "miembro";

export async function rolEnOrg(organizacionId: number, userId: number): Promise<RolOrg | null> {
  const m = await db.orm.public.MiembroOrganizacion.where((x) => x.organizacionId.eq(organizacionId))
    .where((x) => x.userId.eq(userId))
    .first();
  return (m?.rol as RolOrg | undefined) ?? null;
}

/** Gestion de una organizacion: su administrador o el superadmin (User.isAdmin). */
export async function requireOrgAdmin(organizacionId: number) {
  const user = await requireUser();
  if (!Number.isInteger(organizacionId)) notFound();
  const [organizacion, rol] = await Promise.all([
    db.orm.public.Organizacion.first({ id: organizacionId }),
    rolEnOrg(organizacionId, user.id),
  ]);
  if (!organizacion || (rol !== "admin" && !user.isAdmin)) notFound();
  return { user, organizacion };
}

/** Organizaciones del usuario con su rol, ordenadas por nombre. */
export async function listOrgsDe(userId: number) {
  const membresias = await db.orm.public.MiembroOrganizacion.where((m) => m.userId.eq(userId)).all();
  if (membresias.length === 0) return [];
  const ids = membresias.map((m) => m.organizacionId);
  const orgs = await db.orm.public.Organizacion.where((o) => o.id.in(ids)).all();
  const rolDe = new Map(membresias.map((m) => [m.organizacionId, m.rol as RolOrg]));
  return orgs.map((o) => ({ ...o, rol: rolDe.get(o.id)! })).sort((a, b) => a.nombre.localeCompare(b.nombre));
}
