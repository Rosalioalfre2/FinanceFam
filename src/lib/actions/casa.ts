"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireCasaAccess } from "@/src/lib/auth";
import { inputToCents } from "@/src/lib/money";
import { saveUploadedFile } from "@/src/lib/uploads";
import { parseDateOnly } from "@/src/lib/date";

export async function createCompraCasaAction(formData: FormData) {
  await requireCasaAccess();

  const categoriaId = Number(formData.get("categoriaId"));
  const categoria = await db.orm.public.Categoria.first({ id: categoriaId });
  if (!categoria || categoria.modulo !== "casa") {
    throw new Error("Categoria invalida para Casa");
  }

  const subRaw = formData.get("subcategoriaId");
  const subcategoriaId = subRaw ? Number(subRaw) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Error("Subcategoria invalida");
  }

  const compradorId = Number(formData.get("compradorId"));
  const comprador = await db.orm.public.ParticipanteCasa.first({ id: compradorId });
  if (!comprador) throw new Error("Persona invalida (quien compro)");

  const participanteIds = formData
    .getAll("participantes")
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));
  if (participanteIds.length === 0) {
    throw new Error("Elige al menos un participante para dividir el gasto");
  }

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "casa");

  await db.transaction(async (tx) => {
    const compra = await tx.orm.public.CompraCasa.create({
      montoCents: inputToCents(formData.get("monto")),
      descripcion: String(formData.get("descripcion") ?? "").trim(),
      categoriaId,
      subcategoriaId,
      compradorId,
      fecha: parseDateOnly(formData.get("fecha")),
      comentario: String(formData.get("comentario") ?? "").trim() || null,
      fotoUrl,
    });

    for (const participanteId of participanteIds) {
      await tx.orm.public.CompraCasaParticipante.create({ compraId: compra.id, participanteId });
    }
  });

  revalidatePath("/casa");
  redirect("/casa/compras");
}

export async function updateCompraCasaAction(formData: FormData) {
  await requireCasaAccess();

  const id = Number(formData.get("id"));

  const categoriaId = Number(formData.get("categoriaId"));
  const categoria = await db.orm.public.Categoria.first({ id: categoriaId });
  if (!categoria || categoria.modulo !== "casa") {
    throw new Error("Categoria invalida para Casa");
  }

  const subRaw = formData.get("subcategoriaId");
  const subcategoriaId = subRaw ? Number(subRaw) : null;
  if (subcategoriaId) {
    const sub = await db.orm.public.Subcategoria.first({ id: subcategoriaId });
    if (!sub || sub.categoriaId !== categoriaId) throw new Error("Subcategoria invalida");
  }

  const compradorId = Number(formData.get("compradorId"));
  const comprador = await db.orm.public.ParticipanteCasa.first({ id: compradorId });
  if (!comprador) throw new Error("Persona invalida (quien compro)");

  const participanteIds = formData
    .getAll("participantes")
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));
  if (participanteIds.length === 0) {
    throw new Error("Elige al menos un participante para dividir el gasto");
  }

  const fotoUrl = await saveUploadedFile(formData.get("foto") as File | null, "casa");

  await db.transaction(async (tx) => {
    await tx.orm.public.CompraCasa.where({ id }).update({
      montoCents: inputToCents(formData.get("monto")),
      descripcion: String(formData.get("descripcion") ?? "").trim(),
      categoriaId,
      subcategoriaId,
      compradorId,
      fecha: parseDateOnly(formData.get("fecha")),
      comentario: String(formData.get("comentario") ?? "").trim() || null,
      ...(fotoUrl ? { fotoUrl } : {}),
    });

    const existentes = await tx.orm.public.CompraCasaParticipante.where((p) => p.compraId.eq(id)).all();
    const existentesIds = new Set(existentes.map((p) => p.participanteId));
    const seleccionadosIds = new Set(participanteIds);

    for (const existente of existentes) {
      if (!seleccionadosIds.has(existente.participanteId)) {
        await tx.orm.public.CompraCasaParticipante.where({ id: existente.id }).delete();
      }
    }
    for (const participanteId of participanteIds) {
      if (!existentesIds.has(participanteId)) {
        await tx.orm.public.CompraCasaParticipante.create({ compraId: id, participanteId });
      }
    }
  });

  revalidatePath("/casa");
  redirect("/casa/compras");
}

export async function deleteCompraCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.CompraCasa.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/casa");
  revalidatePath("/casa/compras");
}

export async function createParticipanteCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.ParticipanteCasa.create({
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "👤").trim(),
  });
  revalidatePath("/casa/participantes");
  revalidatePath("/casa/compras/new");
}

export async function deleteParticipanteCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.ParticipanteCasa.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/casa/participantes");
}

export async function createCategoriaCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.Categoria.create({
    modulo: "casa",
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "🏷️").trim(),
  });
  revalidatePath("/casa/categorias");
}

export async function createSubcategoriaCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.Subcategoria.create({
    categoriaId: Number(formData.get("categoriaId")),
    nombre: String(formData.get("nombre") ?? "").trim(),
    emoji: String(formData.get("emoji") ?? "").trim() || null,
  });
  revalidatePath("/casa/categorias");
}

export async function deleteCategoriaCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.Categoria.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/casa/categorias");
}

export async function deleteSubcategoriaCasaAction(formData: FormData) {
  await requireCasaAccess();
  await db.orm.public.Subcategoria.where({ id: Number(formData.get("id")) }).delete();
  revalidatePath("/casa/categorias");
}

export async function createCorteAction(formData: FormData) {
  const user = await requireCasaAccess();

  const startDate = parseDateOnly(formData.get("startDate"));
  const endDate = parseDateOnly(formData.get("endDate"));
  if (startDate > endDate) {
    throw new Error("Rango de fechas invalido");
  }

  const corte = await db.transaction(async (tx) => {
    const created = await tx.orm.public.CorteCasa.create({
      startDate,
      endDate,
      createdById: user.id,
      closedAt: new Date(),
    });

    await tx.orm.public.CompraCasa.where((c) => c.corteId.isNull())
      .where((c) => c.fecha.gte(startDate))
      .where((c) => c.fecha.lte(endDate))
      .update({ corteId: created.id });

    return created;
  });

  revalidatePath("/casa");
  revalidatePath("/casa/cortes");
  redirect(`/casa/cortes/${corte.id}`);
}

export async function revertCorteAction(formData: FormData) {
  await requireCasaAccess();
  const id = Number(formData.get("id"));

  await db.transaction(async (tx) => {
    await tx.orm.public.CompraCasa.where((c) => c.corteId.eq(id)).update({ corteId: null });
    await tx.orm.public.CorteCasa.where({ id }).delete();
  });

  revalidatePath("/casa");
  revalidatePath("/casa/cortes");
  redirect("/casa/cortes");
}

export async function addComprasACorteAction(formData: FormData) {
  await requireCasaAccess();
  const corteId = Number(formData.get("corteId"));

  const compraIds = formData
    .getAll("compraIds")
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));

  if (compraIds.length > 0) {
    await db.orm.public.CompraCasa.where((c) => c.corteId.isNull())
      .where((c) => c.id.in(compraIds))
      .update({ corteId });
  }

  revalidatePath("/casa");
  revalidatePath("/casa/cortes");
  redirect(`/casa/cortes/${corteId}`);
}
