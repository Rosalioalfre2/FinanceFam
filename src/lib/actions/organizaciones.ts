"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireAdmin, hashPassword } from "@/src/lib/auth";
import { requireOrgAdmin, rolEnOrg, type RolOrg } from "@/src/lib/organizaciones";
import { accion, Aviso } from "@/src/lib/avisos";

const text = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const base = (id: number) => `/organizaciones/${id}`;

function rolValido(v: FormDataEntryValue | null): RolOrg {
  const rol = text(v);
  if (rol !== "admin" && rol !== "miembro") throw new Aviso("Rol inválido");
  return rol;
}

async function usuarioActivo(username: string) {
  const user = await db.orm.public.User.first((u) => u.username.eq(username.toLowerCase()));
  if (!user || !user.active) throw new Aviso("Usuario no encontrado");
  return user;
}

async function exigirOtroAdmin(organizacionId: number, userId: number) {
  const admins = await db.orm.public.MiembroOrganizacion.where((m) => m.organizacionId.eq(organizacionId))
    .where((m) => m.rol.eq("admin"))
    .all();
  if (!admins.some((m) => m.userId !== userId)) throw new Aviso("La organización necesita al menos un administrador");
}

// ── Solo superadmin ──

export const crearOrganizacionAction = accion(async (formData) => {
  await requireAdmin();
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  const admin = await usuarioActivo(text(formData.get("username")));

  await db.transaction(async (tx) => {
    const org = await tx.orm.public.Organizacion.create({ nombre });
    await tx.orm.public.MiembroOrganizacion.create({ organizacionId: org.id, userId: admin.id, rol: "admin" });
  });
  revalidatePath("/admin/organizaciones");
});

export const eliminarOrganizacionAction = accion(async (formData) => {
  await requireAdmin();
  const id = Number(formData.get("organizacionId"));
  // La llave foranea de proyecto impide borrar una organizacion con proyectos.
  await db.orm.public.Organizacion.where({ id }).deleteFirst();
  revalidatePath("/admin/organizaciones");
});

// ── Administrador de la organizacion (o superadmin) ──

export const renombrarOrganizacionAction = accion(async (formData) => {
  const id = Number(formData.get("organizacionId"));
  await requireOrgAdmin(id);
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  await db.orm.public.Organizacion.where({ id }).updateFirst({ nombre });
  revalidatePath(base(id));
});

/** Cuenta nueva: nunca superadmin; queda dentro de la organizacion. */
export const crearCuentaOrgAction = accion(async (formData) => {
  const organizacionId = Number(formData.get("organizacionId"));
  await requireOrgAdmin(organizacionId);
  const username = text(formData.get("username")).toLowerCase();
  const name = text(formData.get("name"));
  const password = String(formData.get("password") ?? "");
  if (!username || !name || !password) throw new Aviso("Completa nombre, usuario y contraseña");
  const rol = rolValido(formData.get("rol"));

  await db.transaction(async (tx) => {
    const user = await tx.orm.public.User.create({ username, name, passwordHash: hashPassword(password), isAdmin: false });
    await tx.orm.public.MiembroOrganizacion.create({ organizacionId, userId: user.id, rol });
  });
  revalidatePath(base(organizacionId));
});

export const agregarCuentaOrgAction = accion(async (formData) => {
  const organizacionId = Number(formData.get("organizacionId"));
  await requireOrgAdmin(organizacionId);
  const user = await usuarioActivo(text(formData.get("username")));
  if (await rolEnOrg(organizacionId, user.id)) throw new Aviso("Ya pertenece a la organización");
  await db.orm.public.MiembroOrganizacion.create({ organizacionId, userId: user.id, rol: rolValido(formData.get("rol")) });
  revalidatePath(base(organizacionId));
});

export const cambiarRolOrgAction = accion(async (formData) => {
  const organizacionId = Number(formData.get("organizacionId"));
  await requireOrgAdmin(organizacionId);
  const userId = Number(formData.get("userId"));
  const rol = rolValido(formData.get("rol"));
  if (rol !== "admin") await exigirOtroAdmin(organizacionId, userId);
  await db.orm.public.MiembroOrganizacion.where((m) => m.organizacionId.eq(organizacionId))
    .where((m) => m.userId.eq(userId))
    .updateFirst({ rol });
  revalidatePath(base(organizacionId));
});

/** Saca de la organizacion y de todos sus proyectos; la cuenta no se borra. */
export const quitarDeOrgAction = accion(async (formData) => {
  const organizacionId = Number(formData.get("organizacionId"));
  const { user } = await requireOrgAdmin(organizacionId);
  const userId = Number(formData.get("userId"));
  await exigirOtroAdmin(organizacionId, userId);
  const proyectos = await db.orm.public.Proyecto.where((p) => p.organizacionId.eq(organizacionId)).all();

  await db.transaction(async (tx) => {
    if (proyectos.length > 0) {
      await tx.orm.public.MiembroProyecto.where((m) => m.userId.eq(userId))
        .where((m) => m.proyectoId.in(proyectos.map((p) => p.id)))
        .deleteAll();
    }
    await tx.orm.public.MiembroOrganizacion.where((m) => m.organizacionId.eq(organizacionId))
      .where((m) => m.userId.eq(userId))
      .deleteFirst();
  });

  revalidatePath("/");
  if (userId === user.id && !user.isAdmin) redirect("/");
  revalidatePath(base(organizacionId));
});
