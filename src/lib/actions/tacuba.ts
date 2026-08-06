"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireTacubaAccess } from "@/src/lib/auth";
import { inputToCents } from "@/src/lib/money";
import { saveUploadedFile } from "@/src/lib/uploads";
import { parseDateOnly } from "@/src/lib/date";

export async function createIngresoAction(formData: FormData) {
  await requireTacubaAccess();

  const personaId = Number(formData.get("personaId"));
  const persona = await db.orm.public.Persona.first({ id: personaId });
  if (!persona) throw new Error("Persona invalida");

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "tacuba");

  await db.orm.public.Ingreso.create({
    montoCents: inputToCents(formData.get("monto")),
    personaId,
    fecha: new Date(String(formData.get("fecha"))),
    comentario: String(formData.get("comentario") ?? "").trim() || null,
    fotoUrl,
  });

  revalidatePath("/tacuba");
  redirect("/tacuba/ingresos");
}

export async function updateIngresoAction(formData: FormData) {
  await requireTacubaAccess();

  const id = Number(formData.get("id"));
  const personaId = Number(formData.get("personaId"));
  const persona = await db.orm.public.Persona.first({ id: personaId });
  if (!persona) throw new Error("Persona invalida");

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "tacuba");

  await db.orm.public.Ingreso.where({ id }).update({
    montoCents: inputToCents(formData.get("monto")),
    personaId,
    fecha: new Date(String(formData.get("fecha"))),
    comentario: String(formData.get("comentario") ?? "").trim() || null,
    ...(fotoUrl ? { fotoUrl } : {}),
  });

  revalidatePath("/tacuba");
  redirect("/tacuba/ingresos");
}

export async function deleteIngresoAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Ingreso.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/tacuba");
  revalidatePath("/tacuba/ingresos");
}

export async function createPersonaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Persona.create({
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "👤").trim(),
  });
  revalidatePath("/tacuba/personas");
  revalidatePath("/tacuba/ingresos/new");
}

export async function deletePersonaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Persona.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/tacuba/personas");
}

export async function createGastoTacubaAction(formData: FormData) {
  await requireTacubaAccess();

  const categoriaId = Number(formData.get("categoriaId"));
  const categoria = await db.orm.public.Categoria.first({ id: categoriaId });
  if (!categoria || categoria.modulo !== "tacuba") {
    throw new Error("Categoria invalida para Tacuba");
  }

  const subRaw = formData.get("subcategoriaId");
  const subcategoriaId = subRaw ? Number(subRaw) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Error("Subcategoria invalida");
  }

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "tacuba");

  await db.orm.public.GastoTacuba.create({
    montoCents: inputToCents(formData.get("monto")),
    categoriaId,
    subcategoriaId,
    fecha: new Date(String(formData.get("fecha"))),
    comentario: String(formData.get("comentario") ?? "").trim() || null,
    fotoUrl,
  });

  revalidatePath("/tacuba");
  redirect("/tacuba/gastos");
}

export async function updateGastoTacubaAction(formData: FormData) {
  await requireTacubaAccess();

  const id = Number(formData.get("id"));
  const categoriaId = Number(formData.get("categoriaId"));
  const categoria = await db.orm.public.Categoria.first({ id: categoriaId });
  if (!categoria || categoria.modulo !== "tacuba") {
    throw new Error("Categoria invalida para Tacuba");
  }

  const subRaw = formData.get("subcategoriaId");
  const subcategoriaId = subRaw ? Number(subRaw) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Error("Subcategoria invalida");
  }

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "tacuba");

  await db.orm.public.GastoTacuba.where({ id }).update({
    montoCents: inputToCents(formData.get("monto")),
    categoriaId,
    subcategoriaId,
    fecha: new Date(String(formData.get("fecha"))),
    comentario: String(formData.get("comentario") ?? "").trim() || null,
    ...(fotoUrl ? { fotoUrl } : {}),
  });

  revalidatePath("/tacuba");
  redirect("/tacuba/gastos");
}

export async function deleteGastoTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.GastoTacuba.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/tacuba");
  revalidatePath("/tacuba/gastos");
}

export async function createCategoriaTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Categoria.create({
    modulo: "tacuba",
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "🏷️").trim(),
  });
  revalidatePath("/tacuba/categorias");
}

export async function createSubcategoriaTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Subcategoria.create({
    categoriaId: Number(formData.get("categoriaId")),
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "").trim() || null,
  });
  revalidatePath("/tacuba/categorias");
}

export async function deleteCategoriaTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Categoria.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/tacuba/categorias");
}

export async function deleteSubcategoriaTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  await db.orm.public.Subcategoria.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/tacuba/categorias");
}

export async function createCorteTacubaAction(formData: FormData) {
  const user = await requireTacubaAccess();

  const startDate = parseDateOnly(formData.get("startDate"));
  const endDate = parseDateOnly(formData.get("endDate"));
  if (startDate > endDate) {
    throw new Error("Rango de fechas invalido");
  }

  const corte = await db.transaction(async (tx) => {
    const created = await tx.orm.public.CorteTacuba.create({
      startDate,
      endDate,
      createdById: user.id,
      closedAt: new Date(),
    });

    await tx.orm.public.Ingreso.where((i) => i.corteId.isNull())
      .where((i) => i.fecha.gte(startDate))
      .where((i) => i.fecha.lte(endDate))
      .update({ corteId: created.id });

    await tx.orm.public.GastoTacuba.where((g) => g.corteId.isNull())
      .where((g) => g.fecha.gte(startDate))
      .where((g) => g.fecha.lte(endDate))
      .update({ corteId: created.id });

    return created;
  });

  revalidatePath("/tacuba");
  revalidatePath("/tacuba/cortes");
  redirect(`/tacuba/cortes/${corte.id}`);
}

export async function revertCorteTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  const id = Number(formData.get("id"));

  await db.transaction(async (tx) => {
    await tx.orm.public.Ingreso.where((i) => i.corteId.eq(id)).update({ corteId: null });
    await tx.orm.public.GastoTacuba.where((g) => g.corteId.eq(id)).update({ corteId: null });
    await tx.orm.public.CorteTacuba.where({ id }).delete();
  });

  revalidatePath("/tacuba");
  revalidatePath("/tacuba/cortes");
  redirect("/tacuba/cortes");
}

export async function addPendientesACorteTacubaAction(formData: FormData) {
  await requireTacubaAccess();
  const corteId = Number(formData.get("corteId"));

  const ingresoIds = formData
    .getAll("ingresoIds")
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));
  const gastoIds = formData
    .getAll("gastoIds")
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));

  if (ingresoIds.length > 0) {
    await db.orm.public.Ingreso.where((i) => i.corteId.isNull())
      .where((i) => i.id.in(ingresoIds))
      .update({ corteId });
  }
  if (gastoIds.length > 0) {
    await db.orm.public.GastoTacuba.where((g) => g.corteId.isNull())
      .where((g) => g.id.in(gastoIds))
      .update({ corteId });
  }

  revalidatePath("/tacuba");
  revalidatePath("/tacuba/cortes");
  redirect(`/tacuba/cortes/${corteId}`);
}
