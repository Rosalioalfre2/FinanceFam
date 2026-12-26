"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireUser } from "@/src/lib/auth";
import { requireProyecto, type Rol } from "@/src/lib/proyectos";
import { rolEnOrg } from "@/src/lib/organizaciones";
import { inputToCents } from "@/src/lib/money";
import { parseDateOnly } from "@/src/lib/date";
import { saveUploadedFile } from "@/src/lib/uploads";
import { accion, Aviso } from "@/src/lib/avisos";
import { estadoInicial, estadoTrasEditar } from "@/src/lib/aprobacion";

const ROLES: Rol[] = ["dueno", "aprobador", "editor", "lector"];
const text = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const optText = (v: FormDataEntryValue | null) => text(v) || null;
const optCents = (v: FormDataEntryValue | null) => (text(v) ? inputToCents(v) : null);
const num = (v: FormDataEntryValue | null) => Number(v);
const base = (proyectoId: number) => `/proyectos/${proyectoId}`;

function rolValido(v: FormDataEntryValue | null): Rol {
  const rol = text(v) as Rol;
  if (!ROLES.includes(rol)) throw new Aviso("Rol inválido");
  return rol;
}

// ── Proyecto ──

export const crearProyectoAction = accion(async (formData) => {
  const user = await requireUser();
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  const organizacionId = num(formData.get("organizacionId"));
  if (!(await rolEnOrg(organizacionId, user.id))) throw new Aviso("Elige una de tus organizaciones");

  const proyecto = await db.transaction(async (tx) => {
    const p = await tx.orm.public.Proyecto.create({
      nombre,
      organizacionId,
      emoji: text(formData.get("emoji")) || "📁",
      descripcion: optText(formData.get("descripcion")),
      presupuestoCents: optCents(formData.get("presupuesto")),
      usaCortes: Boolean(formData.get("usaCortes")),
      dividirGastos: Boolean(formData.get("dividirGastos")),
      requiereAprobacion: Boolean(formData.get("requiereAprobacion")),
      createdById: user.id,
    });
    await tx.orm.public.MiembroProyecto.create({ proyectoId: p.id, userId: user.id, rol: "dueno" });
    return p;
  });

  revalidatePath("/");
  redirect(base(proyecto.id));
});

export const actualizarProyectoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "dueno");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");

  await db.orm.public.Proyecto.where({ id: proyectoId }).updateFirst({
    nombre,
    emoji: text(formData.get("emoji")) || "📁",
    descripcion: optText(formData.get("descripcion")),
    presupuestoCents: optCents(formData.get("presupuesto")),
    usaCortes: Boolean(formData.get("usaCortes")),
    dividirGastos: Boolean(formData.get("dividirGastos")),
    requiereAprobacion: Boolean(formData.get("requiereAprobacion")),
  });

  revalidatePath("/");
  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/ajustes`);
});

export const eliminarProyectoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const { proyecto } = await requireProyecto(proyectoId, "dueno");
  // Confirmacion explicita: borrar es irreversible y arrastra todos sus movimientos.
  if (text(formData.get("confirmar")) !== proyecto.nombre) {
    throw new Aviso("Escribe el nombre del proyecto para confirmar");
  }
  await db.orm.public.Proyecto.where({ id: proyectoId }).deleteFirst();
  revalidatePath("/");
  redirect("/");
});

// ── Miembros ──

export const agregarMiembroAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const { proyecto } = await requireProyecto(proyectoId, "dueno");
  const username = text(formData.get("username")).toLowerCase();
  const user = await db.orm.public.User.first((u) => u.username.eq(username));
  if (!user || !user.active) throw new Aviso("Usuario no encontrado");
  if (!(await rolEnOrg(proyecto.organizacionId, user.id))) {
    throw new Aviso("Ese usuario no pertenece a la organización del proyecto");
  }

  const existe = await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(user.id))
    .first();
  if (existe) throw new Aviso("Ya es miembro del proyecto");

  await db.orm.public.MiembroProyecto.create({ proyectoId, userId: user.id, rol: rolValido(formData.get("rol")) });
  revalidatePath(`${base(proyectoId)}/miembros`);
});

async function otrosDuenos(proyectoId: number, excluirUserId: number) {
  const duenos = await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.rol.eq("dueno"))
    .all();
  return duenos.filter((m) => m.userId !== excluirUserId).length;
}

export const cambiarRolMiembroAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "dueno");
  const userId = num(formData.get("userId"));
  const rol = rolValido(formData.get("rol"));
  if (rol !== "dueno" && (await otrosDuenos(proyectoId, userId)) === 0) {
    throw new Aviso("El proyecto debe tener al menos un dueño");
  }
  await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(userId))
    .updateFirst({ rol });
  revalidatePath(`${base(proyectoId)}/miembros`);
});

/** Dueno quita a cualquiera; cualquier miembro puede salirse. Siempre queda un dueno. */
export const quitarMiembroAction = accion(async (formData) => {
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
    throw new Aviso("El proyecto debe tener al menos un dueño");
  }
  await db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.userId.eq(userId))
    .deleteFirst();

  revalidatePath("/");
  if (esSalida) redirect("/");
  revalidatePath(`${base(proyectoId)}/miembros`);
});

// ── Movimientos ──

async function datosMovimiento(proyectoId: number, formData: FormData, dividir: boolean) {
  const tipoRaw = text(formData.get("tipo"));
  if (tipoRaw !== "ingreso" && tipoRaw !== "gasto") throw new Aviso("Tipo invalido");
  const tipo: "ingreso" | "gasto" = tipoRaw;

  const categoriaId = text(formData.get("categoriaId")) ? num(formData.get("categoriaId")) : null;
  if (categoriaId) {
    const cat = await db.orm.public.Categoria.first({ id: categoriaId });
    if (!cat || cat.proyectoId !== proyectoId) throw new Aviso("Categoria invalida");
  }
  const subcategoriaId = categoriaId && text(formData.get("subcategoriaId")) ? num(formData.get("subcategoriaId")) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Aviso("Subcategoria invalida");
  }
  const participanteId = text(formData.get("participanteId")) ? num(formData.get("participanteId")) : null;
  const divisionIds = dividir ? formData.getAll("divisionIds").map(num) : [];
  for (const id of [participanteId, ...divisionIds]) {
    if (id == null) continue;
    const p = await db.orm.public.Participante.first({ id });
    if (!p || p.proyectoId !== proyectoId) throw new Aviso("Participante invalido");
  }

  // obligatorios (solo si el proyecto tiene de donde elegir); descripcion, comentario y foto son opcionales
  if (!categoriaId && (await db.orm.public.Categoria.first({ proyectoId }))) throw new Aviso("Elige una categoria");
  if (categoriaId && !subcategoriaId && (await db.orm.public.Subcategoria.first({ categoriaId }))) {
    throw new Aviso("Elige una subcategoria");
  }
  if (!participanteId || (dividir && tipo === "gasto" && divisionIds.length === 0)) {
    if (await db.orm.public.Participante.first({ proyectoId })) {
      throw new Aviso(participanteId ? "Elige entre quienes se divide el gasto" : "Elige quien pago o aporta");
    }
  }

  const montoCents = inputToCents(formData.get("monto"));
  if (montoCents <= 0) throw new Aviso("El monto debe ser mayor a cero");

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

export const crearMovimientoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const { user, proyecto, puedeAprobar } = await requireProyecto(proyectoId, "editor");
  const { data, divisionIds } = await datosMovimiento(proyectoId, formData, proyecto.dividirGastos);
  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, `proyecto-${proyectoId}`);
  const estado = estadoInicial(data.tipo, proyecto.requiereAprobacion, puedeAprobar);

  await db.transaction(async (tx) => {
    const mov = await tx.orm.public.Movimiento.create({ ...data, proyectoId, fotoUrl, estado, creadoPorId: user.id });
    for (const participanteId of divisionIds) {
      await tx.orm.public.MovimientoParticipante.create({ movimientoId: mov.id, participanteId });
    }
  });

  revalidatePath(base(proyectoId), "layout");
});

export const actualizarMovimientoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  const { proyecto, puedeAprobar } = await requireProyecto(proyectoId, "editor");
  const existente = await db.orm.public.Movimiento.first({ id });
  if (!existente || existente.proyectoId !== proyectoId) throw new Aviso("Movimiento invalido");
  if (existente.corteId) {
    const corte = await db.orm.public.Corte.first({ id: existente.corteId });
    if (corte?.closedAt) throw new Aviso("El movimiento esta en un corte cerrado");
  }
  const { data, divisionIds } = await datosMovimiento(proyectoId, formData, proyecto.dividirGastos);
  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, `proyecto-${proyectoId}`);

  const estado = estadoTrasEditar(existente.estado, data.tipo, proyecto.requiereAprobacion, puedeAprobar);

  await db.transaction(async (tx) => {
    await tx.orm.public.Movimiento.where({ id }).updateFirst({
      ...data,
      estado,
      ...(puedeAprobar ? {} : { revisadoPorId: null, revisadoEn: null }),
      ...(fotoUrl ? { fotoUrl } : {}),
    });
    await tx.orm.public.MovimientoParticipante.where((d) => d.movimientoId.eq(id)).deleteAll();
    for (const participanteId of divisionIds) {
      await tx.orm.public.MovimientoParticipante.create({ movimientoId: id, participanteId });
    }
  });

  revalidatePath(base(proyectoId), "layout");
});

export const eliminarMovimientoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const existente = await db.orm.public.Movimiento.first({ id });
  if (!existente || existente.proyectoId !== proyectoId) throw new Aviso("Movimiento invalido");
  if (existente.corteId) {
    const corte = await db.orm.public.Corte.first({ id: existente.corteId });
    if (corte?.closedAt) throw new Aviso("El movimiento esta en un corte cerrado");
  }
  await db.orm.public.Movimiento.where({ id }).deleteFirst();
  revalidatePath(base(proyectoId), "layout");
});

export const revisarMovimientoAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const { user } = await requireProyecto(proyectoId, "aprobador");
  const id = num(formData.get("id"));
  const montoCents = num(formData.get("montoCents"));
  const estado = text(formData.get("estado"));
  if ((estado !== "aprobado" && estado !== "rechazado") || !Number.isInteger(id) || !Number.isInteger(montoCents)) {
    throw new Aviso("Solicitud inválida");
  }
  // Un solo UPDATE condicional: se aprueba lo que se vio; si ya lo revisaron o cambio el monto, no toca nada.
  const filas = await db.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.id.eq(id))
    .where((m) => m.estado.eq("por_aprobar"))
    .where((m) => m.montoCents.eq(montoCents))
    .updateAll({ estado, revisadoPorId: user.id, revisadoEn: new Date() });
  if (filas.length === 0) throw new Aviso("Ese gasto cambió o ya fue revisado. Actualiza e inténtalo de nuevo.");
  revalidatePath(base(proyectoId), "layout");
});

// ── Categorias ──

async function categoriaDelProyecto(proyectoId: number, id: number) {
  const cat = await db.orm.public.Categoria.first({ id });
  if (!cat || cat.proyectoId !== proyectoId) throw new Aviso("Categoria invalida");
  return cat;
}

export const crearCategoriaAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  await db.orm.public.Categoria.create({
    proyectoId,
    nombre,
    emoji: text(formData.get("emoji")) || "🏷️",
    presupuestoCents: optCents(formData.get("presupuesto")),
  });
  revalidatePath(`${base(proyectoId)}/categorias`);
});

export const actualizarCategoriaAction = accion(async (formData) => {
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
});

export const eliminarCategoriaAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  await categoriaDelProyecto(proyectoId, id);
  await db.orm.public.Categoria.where({ id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/categorias`);
});

export const crearSubcategoriaAction = accion(async (formData) => {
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
});

export const eliminarSubcategoriaAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const sub = await db.orm.public.Subcategoria.first({ id: num(formData.get("id")) });
  if (!sub) return;
  await categoriaDelProyecto(proyectoId, sub.categoriaId);
  await db.orm.public.Subcategoria.where({ id: sub.id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/categorias`);
});

// ── Participantes ──

export const crearParticipanteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  await requireProyecto(proyectoId, "editor");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  await db.orm.public.Participante.create({ proyectoId, nombre, emoji: text(formData.get("emoji")) || "👤" });
  revalidatePath(`${base(proyectoId)}/participantes`);
});

export const actualizarParticipanteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const p = await db.orm.public.Participante.first({ id });
  if (!p || p.proyectoId !== proyectoId) throw new Aviso("Participante invalido");
  const nombre = text(formData.get("nombre"));
  if (!nombre) throw new Aviso("El nombre es obligatorio");
  await db.orm.public.Participante.where({ id }).updateFirst({ nombre, emoji: text(formData.get("emoji")) || "👤" });
  revalidatePath(base(proyectoId), "layout");
});

export const eliminarParticipanteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const p = await db.orm.public.Participante.first({ id });
  if (!p || p.proyectoId !== proyectoId) throw new Aviso("Participante invalido");
  await db.orm.public.Participante.where({ id }).deleteFirst();
  revalidatePath(`${base(proyectoId)}/participantes`);
});

// ── Cortes (sprints, opcionales por proyecto) ──

export const crearCorteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const { user, proyecto } = await requireProyecto(proyectoId, "editor");
  if (!proyecto.usaCortes) throw new Aviso("Este proyecto no usa cortes");
  const startDate = parseDateOnly(formData.get("startDate"));
  const endDate = parseDateOnly(formData.get("endDate"));
  if (startDate > endDate) throw new Aviso("Rango de fechas invalido");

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
      .where((m) => m.estado.eq("aprobado"))
      .where((m) => m.fecha.gte(startDate))
      .where((m) => m.fecha.lte(endDate))
      .updateAll({ corteId: created.id });
    return created;
  });

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes/${corte.id}`);
});

export const revertirCorteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const id = num(formData.get("id"));
  await requireProyecto(proyectoId, "editor");
  const corte = await db.orm.public.Corte.first({ id });
  if (!corte || corte.proyectoId !== proyectoId) throw new Aviso("Corte invalido");

  await db.transaction(async (tx) => {
    await tx.orm.public.Movimiento.where((m) => m.corteId.eq(id)).updateAll({ corteId: null });
    await tx.orm.public.Corte.where({ id }).deleteFirst();
  });

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes`);
});

export const agregarPendientesACorteAction = accion(async (formData) => {
  const proyectoId = num(formData.get("proyectoId"));
  const corteId = num(formData.get("corteId"));
  await requireProyecto(proyectoId, "editor");
  const corte = await db.orm.public.Corte.first({ id: corteId });
  if (!corte || corte.proyectoId !== proyectoId) throw new Aviso("Corte invalido");

  const ids = formData.getAll("movimientoIds").map(num).filter((n) => Number.isFinite(n));
  if (ids.length > 0) {
    await db.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId))
      .where((m) => m.corteId.isNull())
      .where((m) => m.estado.eq("aprobado"))
      .where((m) => m.id.in(ids))
      .updateAll({ corteId });
  }

  revalidatePath(base(proyectoId), "layout");
  redirect(`${base(proyectoId)}/cortes/${corteId}`);
});
