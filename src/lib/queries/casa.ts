import { db } from "@/src/prisma/db";
import { dateKey } from "@/src/lib/period";

export type CategoriaTotal = { categoriaId: number; nombre: string; emoji: string; totalCents: number };
export type DailyTotalCasa = { date: string; montoCents: number };

export async function listCategoriasCasa() {
  return db.orm.public.Categoria.where((c) => c.modulo.eq("casa"))
    .orderBy((c) => c.nombre.asc())
    .include("subcategorias", (s) => s.select("id", "nombre", "emoji").orderBy((sc) => sc.nombre.asc()))
    .all();
}

export async function listParticipantesCasa() {
  return db.orm.public.ParticipanteCasa.orderBy((p) => p.nombre.asc()).all();
}

export async function getCompra(id: number) {
  return db.orm.public.CompraCasa.where({ id })
    .include("participantes", (p) => p.select("id", "participanteId"))
    .first();
}

export type ComprasFilter = {
  compradorId?: number;
  categoriaId?: number;
  from?: Date;
  to?: Date;
};

export async function listCompras(filter: ComprasFilter = {}, page = 1, pageSize = 20) {
  let q = db.orm.public.CompraCasa.orderBy((c) => c.fecha.desc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("subcategoria", (s) => s.select("id", "nombre", "emoji"))
    .include("comprador", (p) => p.select("id", "nombre", "emoji"))
    .include("participantes", (p) => p.select("id", "participanteId").include("participante", (u) => u.select("id", "nombre", "emoji")));
  if (filter.compradorId) q = q.where((c) => c.compradorId.eq(filter.compradorId!));
  if (filter.categoriaId) q = q.where((c) => c.categoriaId.eq(filter.categoriaId!));
  if (filter.from) q = q.where((c) => c.fecha.gte(filter.from!));
  if (filter.to) q = q.where((c) => c.fecha.lte(filter.to!));

  const [items, { total }] = await Promise.all([
    q.skip((page - 1) * pageSize).take(pageSize).all(),
    q.aggregate((a) => ({ total: a.count() })),
  ]);
  return { items, total, page, pageSize };
}

export async function listComprasPendientes() {
  return db.orm.public.CompraCasa.where((c) => c.corteId.isNull())
    .orderBy((c) => c.fecha.desc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("comprador", (p) => p.select("id", "nombre", "emoji"))
    .include("participantes", (p) => p.select("id", "participanteId").include("participante", (u) => u.select("id", "nombre", "emoji")))
    .all();
}

export async function sumComprasPendientesCents(): Promise<number> {
  const r = await db.orm.public.CompraCasa.where((c) => c.corteId.isNull()).aggregate((a) => ({
    total: a.sum("montoCents"),
  }));
  return r.total ?? 0;
}

export async function previewComprasEnRango(from: Date, to: Date) {
  return db.orm.public.CompraCasa.where((c) => c.corteId.isNull())
    .where((c) => c.fecha.gte(from))
    .where((c) => c.fecha.lte(to))
    .orderBy((c) => c.fecha.asc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("comprador", (p) => p.select("id", "nombre", "emoji"))
    .include("participantes", (p) => p.select("id", "participanteId").include("participante", (u) => u.select("id", "nombre", "emoji")))
    .all();
}

export async function listCortes() {
  return db.orm.public.CorteCasa.orderBy((c) => c.startDate.desc())
    .include("createdBy", (u) => u.select("id", "name"))
    .all();
}

export async function getCorte(id: number) {
  return db.orm.public.CorteCasa.first({ id });
}

export async function getComprasDeCorte(corteId: number) {
  return db.orm.public.CompraCasa.where((c) => c.corteId.eq(corteId))
    .orderBy((c) => c.fecha.asc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("comprador", (p) => p.select("id", "nombre", "emoji"))
    .include("participantes", (p) => p.select("id", "participanteId").include("participante", (u) => u.select("id", "nombre", "emoji")))
    .all();
}

export async function sumComprasCents(range: { from: Date; to: Date }): Promise<number> {
  const r = await db.orm.public.CompraCasa.where((c) => c.fecha.gte(range.from))
    .where((c) => c.fecha.lte(range.to))
    .aggregate((a) => ({ total: a.sum("montoCents") }));
  return r.total ?? 0;
}

export async function gastoPorCategoriaCasa(range: { from: Date; to: Date }): Promise<CategoriaTotal[]> {
  const compras = await db.orm.public.CompraCasa.select("categoriaId", "montoCents")
    .where((c) => c.fecha.gte(range.from))
    .where((c) => c.fecha.lte(range.to))
    .all();
  return summarizePorCategoria(compras);
}

export async function gastoPorCategoriaCasaCorte(corteId: number): Promise<CategoriaTotal[]> {
  const compras = await db.orm.public.CompraCasa.select("categoriaId", "montoCents")
    .where((c) => c.corteId.eq(corteId))
    .all();
  return summarizePorCategoria(compras);
}

async function summarizePorCategoria(compras: { categoriaId: number; montoCents: number }[]): Promise<CategoriaTotal[]> {
  const categorias = await db.orm.public.Categoria.where((c) => c.modulo.eq("casa")).all();
  const catById = new Map(categorias.map((c) => [c.id, c]));
  const totals = new Map<number, number>();
  for (const c of compras) {
    totals.set(c.categoriaId, (totals.get(c.categoriaId) ?? 0) + c.montoCents);
  }

  return [...totals.entries()]
    .map(([categoriaId, totalCents]) => {
      const cat = catById.get(categoriaId);
      return { categoriaId, nombre: cat?.nombre ?? "?", emoji: cat?.emoji ?? "❓", totalCents };
    })
    .sort((a, b) => b.totalCents - a.totalCents);
}

function summarizePorDia(compras: { fecha: Date; montoCents: number }[]): DailyTotalCasa[] {
  const byDate = new Map<string, number>();
  for (const c of compras) {
    const key = dateKey(new Date(c.fecha));
    byDate.set(key, (byDate.get(key) ?? 0) + c.montoCents);
  }
  return [...byDate.entries()].map(([date, montoCents]) => ({ date, montoCents })).sort((a, b) => a.date.localeCompare(b.date));
}

export async function dailyTotalsCasa(range: { from: Date; to: Date }): Promise<DailyTotalCasa[]> {
  const compras = await db.orm.public.CompraCasa.select("fecha", "montoCents")
    .where((c) => c.fecha.gte(range.from))
    .where((c) => c.fecha.lte(range.to))
    .all();
  return summarizePorDia(compras);
}

export async function dailyTotalsCasaCorte(corteId: number): Promise<DailyTotalCasa[]> {
  const compras = await db.orm.public.CompraCasa.select("fecha", "montoCents")
    .where((c) => c.corteId.eq(corteId))
    .all();
  return summarizePorDia(compras);
}
