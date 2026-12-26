"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/src/lib/auth";
import { requireProyecto, type Rol } from "@/src/lib/proyectos";
import { inputToCents } from "@/src/lib/money";
import { parseDateOnly } from "@/src/lib/date";
import { saveUploadedFile } from "@/src/lib/uploads";

const ROLES: Rol[] = ["dueno", "editor", "lector"];
const text = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const optText = (v: FormDataEntryValue | null) => text(v) || null;
const optCents = (v: FormDataEntryValue | null) => (text(v) ? inputToCents(v) : null);
const num = (v: FormDataEntryValue | null) => Number(v);
const base = (proyectoId: number) => `/proyectos/${proyectoId}`;

function rolValido(v: FormDataEntryValue | null): Rol {
  const rol = text(v) as Rol;
  if (!ROLES.includes(rol)) throw new Error("Rol invalido");
  return rol;
}

// ── Proyecto ──

export async function crearProyectoAction(formData: FormData) {
  const user = await requireUser();
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Error("El nombre es obligatorio");

  const proyecto = await db.transaction(async (tx) => {
    const p = await tx.orm.public.Proyecto.create({
      nombre,
      emoji: text(formData.get("emoji")) || "📁",
      descripcion: optText(formData.get("descripcion")),
      presupuestoCents: optCents(formData.get("presupuesto")),
      usaCortes: Boolean(formData.get("usaCortes")),
      dividirGastos: Boolean(formData.get("dividirGastos")),
      createdById: user.id,
    });
    await tx.orm.public.MiembroProyecto.create({ proyectoId: p.id, userId: user.id, rol: "dueno" });
    return p;
  });

  revalidatePath("/");
  redirect(base(proyecto.id));
}

export async function actualizarProyectoAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "dueno");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Error("El nombre es obligatorio");

  await db.orm.public.Proyecto.where({ id: proyectoId }).updateFirst({
    nombre,
    emoji: text(formData.get("emoji")) || "📁",
    descripcion: optText(formData.get("descripcion")),
    presupuestoCents: optCents(formData.get("presupuesto")),
    usaCortes: Boolean(formData.get("usaCortes")),
    dividirGastos: Boolean(formData.get("dividirGastos")),
  });

  revalidatePath("/");
  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/ajustes`);
}

export async function eliminarProyectoAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const { proyecto } = await requireProyecto(proyectoId, "dueno");
  // Confirmacion explicita: borrar es irreversible y arrastra todos sus movimientos.
  if (text(formData.get("confirmar")) !== proyecto.nombre) {
    throw new Error("Escribe el nombre del proyecto para confirmar");
  }
  await db.orm.public.Proyecto.where({ id: proyectoId }).deleteFirst();
  revalidatePath("/");
  redirect("/");
}

// ── Miembros ──

export async function agregarMiembroAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "dueno");
  const username = text(formData.get("username")).toLowerCase();
  const user = await db.orm.public.User.first((u) => u.username.eq(username));
  if (!user || !user.active) throw new Error("Usuario no encontrado");

  const existe = await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(user.id))
    .first();
  if (existe) throw new Error("Ya es miembro del proyecto");

  await db.orm.public.MiembroProyecto.create({ proyectoId, userId: user.id, rol: rolValido(formData.get("rol")) });
  revalidatePath(`${base(proyectoId)}/miembros`);
}

async function otrosDuenos(proyectoId: number, excluirUserId: number) {
  const duenos = await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.rol.eq("dueno"))
    .all();
  return duenos.filter((m) => m.userId !== excluirUserId).length;
}

export async function cambiarRolMiembroAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "dueno");
  const userId = num(formData.get("userId"));
  const rol = rolValido(formData.get("rol"));
  if (rol !== "dueno" && (await otrosDuenos(proyectoId, userId)) === 0) {
    throw new Error("El proyecto debe tener al menos un dueno");
  }
  await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(userId))
    .updateFirst({ rol });
  revalidatePath(`${base(proyectoId)}/miembros`);
}

/** Dueno quita a cualquiera; cualquier miembro puede salirse. Siempre queda un dueno. */
export async function quitarMiembroAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const userId = num(formData.get("userId"));
  const actual = await requireUser();
  const esSalida = userId === actual.id;
  await requireProyecto(proyectoId, esSalida ? "lector" : "dueno");

  const objetivo = await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(userId))
    .first();
  if (!objetivo) return;
  if (objetivo.rol === "dueno" && (await otrosDuenos(proyectoId, userId)) === 0) {
    throw new Error("El proyecto debe tener al menos un dueno");
  }
  await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(userId))
    .deleteFirst();

  revalidatePath("/");
  if (esSalida) redirect("/");
  revalidatePath(`${base(proyectoId)}/miembros`);
}

// ── Movimientos ──

async function datosMovimiento(proyectoId: number, formData: FormData, dividir: boolean) {
  const tipoRaw = text(formData.get("tipo"));
  if (tipoRaw !== "ingreso" && tipoRaw !== "gasto") throw new Error("Tipo invalido");
  const tipo: "ingreso" | "gasto" = tipoRaw;

  const categoriaId = text(formData.get("categoriaId")) ? num(formData.get("categoriaId")) : null;
  if (categoriaId) {
    const cat = await db.orm.public.Categoria.first({ id: categoriaId });
    if (!cat || cat.proyectoId !== proyectoId) throw new Error("Categoria invalida");
  }
  const subcategoriaId = categoriaId && text(formData.get("subcategoriaId")) ? num(formData.get("subcategoriaId")) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Error("Subcategoria invalida");
  }
  const participanteId = text(formData.get("participanteId")) ? num(formData.get("participanteId")) : null;
  const divisionIds = dividir ? formData.getAll("divisionIds").map(num) : [];
  for (const id of [participanteId, ...divisionIds]) {
    if (id == null) continue;
    const p = await db.orm.public.Participante.first({ id });
    if (!p || p.proyectoId !== proyectoId) throw new Error("Participante invalido");
  }

  const montoCents = inputToCents(formData.get("monto"));
  if (montoCents <= 0) throw new Error("El monto debe ser mayor a cero");

  return {
    data: {
      tipo,
      montoCents,
      fecha: parseDateOnly(formData.get("fecha")),
      descripcion: optText(formData.get("descripcion")),
      comentario: optText(formData.get("comentario")),
      categoriaId,
      subcategoriaId,
      participanteId,
    },
    divisionIds: [...new Set(divisionIds)],
  };
}

export async function crearMovimientoAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const { proyecto } = await requireProyecto(proyectoId, "editor");
  const { data, divisionIds } = await datosMovimiento(proyectoId, formData, proyecto.dividirGastos);
  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, `proyecto-${proyectoId}`);

  await db.transaction(async (tx) => {
    const mov = await tx.orm.public.Movimiento.create({ ...data, proyectoId, fotoUrl });
    for (const participanteId of divisionIds) {
      await tx.orm.public.MovimientoParticipante.create({ movimientoId: mov.id, participanteId });
    }
  });

  revalidatePath(base(proyectoId), "layout");
}

export async function actualizarMovimientoAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  const { proyecto } = await requireProyecto(proyectoId, "editor");
  const existente = await db.orm.public.Movimiento.first({ id });
  if (!existente || existente.proyectoId !== proyectoId) throw new Error("Movimiento invalido");
  if (existente.corteId) {
    const corte = await db.orm.public.Corte.first({ id: existente.corteId });
    if (corte?.closedAt) throw new Error("El movimiento esta en un corte cerrado");
  }
  const { data, divisionIds } = await datosMovimiento(proyectoId, formData, proyecto.dividirGastos);
  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, `proyecto-${proyectoId}`);

  await db.transaction(async (tx) => {
    await tx.orm.public.Movimiento.where({ id }).updateFirst({ ...data, ...(fotoUrl ? { fotoUrl } : {}) });
    await tx.orm.public.MovimientoParticipante.where((d) => d.movimientoId.eq(id)).deleteAll();
    for (const participanteId of divisionIds) {
      await tx.orm.public.MovimientoParticipante.create({ movimientoId: id, participanteId });
    }
  });

  revalidatePath(base(proyectoId), "layout");
}

export async function eliminarMovimientoAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const existente = await db.orm.public.Movimiento.first({ id });
  if (!existente || existente.proyectoId !== proyectoId) throw new Error("Movimiento invalido");
  if (existente.corteId) {
    const corte = await db.orm.public.Corte.first({ id: existente.corteId });
    if (corte?.closedAt) throw new Error("El movimiento esta en un corte cerrado");
  }
  await db.orm.public.Movimiento.where({ id }).deleteFirst();
  revalidatePath(base(proyectoId), "layout");
}

// ── Categorias ──

async function categoriaDelProyecto(proyectoId: number, id: number) {
  const cat = await db.orm.public.Categoria.first({ id });
  if (!cat || cat.proyectoId !== proyectoId) throw new Error("Categoria invalida");
  return cat;
}

export async function crearCategoriaAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Error("El nombre es obligatorio");
  await db.orm.public.Categoria.create({
    proyectoId,
    nombre,
    emoji: text(formData.get("emoji")) || "🏷️",
    presupuestoCents: optCents(formData.get("presupuesto")),
  });
  revalidatePath(`${base(proyectoId)}/categorias`);
}

export async function actualizarCategoriaAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  await categoriaDelProyecto(proyectoId, id);
  await db.orm.public.Categoria.where({ id }).updateFirst({
    nombre: text(formData.get("nombre")),
    emoji: text(formData.get("emoji")) || "🏷️",
    presupuestoCents: optCents(formData.get("presupuesto")),
  });
  revalidatePath(base(proyectoId), "layout");
}

export async function eliminarCategoriaAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  await categoriaDelProyecto(proyectoId, id);
  await db.orm.public.Categoria.where({ id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/categorias`);
}

export async function crearSubcategoriaAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const categoriaId = num(formData.get("categoriaId"));
  await categoriaDelProyecto(proyectoId, categoriaId);
  await db.orm.public.Subcategoria.create({
    categoriaId,
    nombre: text(formData.get("nombre")),
    emoji: optText(formData.get("emoji")),
  });
  revalidatePath(`${base(proyectoId)}/categorias`);
}

export async function eliminarSubcategoriaAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const sub = await db.orm.public.Subcategoria.first({ id: num(formData.get("id")) });
  if (!sub) return;
  await categoriaDelProyecto(proyectoId, sub.categoriaId);
  await db.orm.public.Subcategoria.where({ id: sub.id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/categorias`);
}

// ── Participantes ──

export async function crearParticipanteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Error("El nombre es obligatorio");
  await db.orm.public.Participante.create({ proyectoId, nombre, emoji: text(formData.get("emoji")) || "👤" });
  revalidatePath(`${base(proyectoId)}/participantes`);
}

export async function actualizarParticipanteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const p = await db.orm.public.Participante.first({ id });
  if (!p || p.proyectoId !== proyectoId) throw new Error("Participante invalido");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Error("El nombre es obligatorio");
  await db.orm.public.Participante.where({ id }).updateFirst({ nombre, emoji: text(formData.get("emoji")) || "👤" });
  revalidatePath(base(proyectoId), "layout");
}

export async function eliminarParticipanteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const p = await db.orm.public.Participante.first({ id });
  if (!p || p.proyectoId !== proyectoId) throw new Error("Participante invalido");
  await db.orm.public.Participante.where({ id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/participantes`);
}

// ── Cortes (sprints, opcionales por proyecto) ──

export async function crearCorteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const { user, proyecto } = await requireProyecto(proyectoId, "editor");
  if (!proyecto.usaCortes) throw new Error("Este proyecto no usa cortes");
  const startDate = parseDateOnly(formData.get("startDate"));
  const endDate = parseDateOnly(formData.get("endDate"));
  if (startDate > endDate) throw new Error("Rango de fechas invalido");

  const corte = await db.transaction(async (tx) => {
    const created = await tx.orm.public.Corte.create({
      proyectoId,
      nombre: optText(formData.get("nombre")),
      startDate,
      endDate,
      createdById: user.id,
      closedAt: new Date(),
    });
    await tx.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId))
      .where((m) => m.corteId.isNull())
      .where((m) => m.fecha.gte(startDate))
      .where((m) => m.fecha.lte(endDate))
      .updateAll({ corteId: created.id });
    return created;
  });

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes/${corte.id}`);
}

export async function revertirCorteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const corte = await db.orm.public.Corte.first({ id });
  if (!corte || corte.proyectoId !== proyectoId) throw new Error("Corte invalido");

  await db.transaction(async (tx) => {
    await tx.orm.public.Movimiento.where((m) => m.corteId.eq(id)).updateAll({ corteId: null });
    await tx.orm.public.Corte.where({ id }).deleteFirst();
  });

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes`);
}

export async function agregarPendientesACorteAction(formData: FormData) {
  const proyectoId = num(formData.get("proyectoId"));
  const corteId = num(formData.get("corteId"));
  await requireProyecto(proyectoId, "editor");
  const corte = await db.orm.public.Corte.first({ id: corteId });
  if (!corte || corte.proyectoId !== proyectoId) throw new Error("Corte invalido");

  const ids = formData.getAll("movimientoIds").map(num).filter((n) => Number.isFinite(n));
  if (ids.length > 0) {
    await db.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId))
      .where((m) => m.corteId.isNull())
      .where((m) => m.id.in(ids))
      .updateAll({ corteId });
  }

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes/${corteId}`);
}
