import { db } from "@/src/prisma/db";
import { dateKey } from "@/src/lib/period";

export type CategoriaTotal = { categoriaId: number; nombre: string; emoji: string; totalCents: number };
export type DailyTotal = { date: string; ingresoCents: number; gastoCents: number };

export async function listCategoriasTacuba() {
  return db.orm.public.Categoria.where((c) => c.modulo.eq("tacuba"))
    .orderBy((c) => c.nombre.asc())
    .include("subcategorias", (s) => s.select("id", "nombre", "emoji").orderBy((sc) => sc.nombre.asc()))
    .all();
}

export async function getBalanceCents(): Promise<number> {
  const [ingresos, gastos] = await Promise.all([
    db.orm.public.Ingreso.aggregate((a) => ({ total: a.sum("montoCents") })),
    db.orm.public.GastoTacuba.aggregate((a) => ({ total: a.sum("montoCents") })),
  ]);
  return (ingresos.total ?? 0) - (gastos.total ?? 0);
}

export async function listPersonas() {
  return db.orm.public.Persona.orderBy((p) => p.nombre.asc()).all();
}

export async function getIngreso(id: number) {
  return db.orm.public.Ingreso.first({ id });
}

export async function getGastoTacuba(id: number) {
  return db.orm.public.GastoTacuba.first({ id });
}

export async function listCortesTacuba() {
  return db.orm.public.CorteTacuba.orderBy((c) => c.startDate.desc())
    .include("createdBy", (u) => u.select("id", "name"))
    .all();
}

export async function getCorteTacuba(id: number) {
  return db.orm.public.CorteTacuba.first({ id });
}

export async function getIngresosDeCorte(corteId: number) {
  return db.orm.public.Ingreso.where((i) => i.corteId.eq(corteId))
    .orderBy((i) => i.fecha.asc())
    .include("persona", (p) => p.select("id", "nombre", "emoji"))
    .all();
}

export async function getGastosDeCorte(corteId: number) {
  return db.orm.public.GastoTacuba.where((g) => g.corteId.eq(corteId))
    .orderBy((g) => g.fecha.asc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("subcategoria", (s) => s.select("id", "nombre", "emoji"))
    .all();
}

export async function listIngresosPendientes() {
  return db.orm.public.Ingreso.where((i) => i.corteId.isNull())
    .orderBy((i) => i.fecha.desc())
    .include("persona", (p) => p.select("id", "nombre", "emoji"))
    .all();
}

export async function listGastosPendientes() {
  return db.orm.public.GastoTacuba.where((g) => g.corteId.isNull())
    .orderBy((g) => g.fecha.desc())
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .all();
}

export async function previewCorteEnRango(from: Date, to: Date) {
  const [ingresos, gastos] = await Promise.all([
    db.orm.public.Ingreso.where((i) => i.corteId.isNull())
      .where((i) => i.fecha.gte(from))
      .where((i) => i.fecha.lte(to))
      .orderBy((i) => i.fecha.asc())
      .include("persona", (p) => p.select("id", "nombre", "emoji"))
      .all(),
    db.orm.public.GastoTacuba.where((g) => g.corteId.isNull())
      .where((g) => g.fecha.gte(from))
      .where((g) => g.fecha.lte(to))
      .orderBy((g) => g.fecha.asc())
      .include("categoria", (c) => c.select("id", "nombre", "emoji"))
      .all(),
  ]);
  return { ingresos, gastos };
}

export async function listIngresos(range?: { from: Date; to: Date }, take = 50) {
  let q = db.orm.public.Ingreso.orderBy((i) => i.fecha.desc())
    .take(take)
    .include("persona", (p) => p.select("id", "nombre", "emoji"));
  if (range) {
    q = q.where((i) => i.fecha.gte(range.from)).where((i) => i.fecha.lte(range.to));
  }
  return q.all();
}

export async function listGastosTacuba(range?: { from: Date; to: Date }, take = 50) {
  let q = db.orm.public.GastoTacuba.orderBy((g) => g.fecha.desc())
    .take(take)
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("subcategoria", (s) => s.select("id", "nombre", "emoji"));
  if (range) {
    q = q.where((g) => g.fecha.gte(range.from)).where((g) => g.fecha.lte(range.to));
  }
  return q.all();
}

export async function sumIngresosCents(range: { from: Date; to: Date }): Promise<number> {
  const r = await db.orm.public.Ingreso.where((i) => i.fecha.gte(range.from))
    .where((i) => i.fecha.lte(range.to))
    .aggregate((a) => ({ total: a.sum("montoCents") }));
  return r.total ?? 0;
}

export async function sumGastosCents(range: { from: Date; to: Date }): Promise<number> {
  const r = await db.orm.public.GastoTacuba.where((g) => g.fecha.gte(range.from))
    .where((g) => g.fecha.lte(range.to))
    .aggregate((a) => ({ total: a.sum("montoCents") }));
  return r.total ?? 0;
}

export async function gastoPorCategoria(range: { from: Date; to: Date }): Promise<CategoriaTotal[]> {
  const [gastos, categorias] = await Promise.all([
    db.orm.public.GastoTacuba.select("categoriaId", "montoCents")
      .where((g) => g.fecha.gte(range.from))
      .where((g) => g.fecha.lte(range.to))
      .all(),
    db.orm.public.Categoria.where((c) => c.modulo.eq("tacuba")).all(),
  ]);

  const catById = new Map(categorias.map((c) => [c.id, c]));
  const totals = new Map<number, number>();
  for (const g of gastos) {
    totals.set(g.categoriaId, (totals.get(g.categoriaId) ?? 0) + g.montoCents);
  }

  return [...totals.entries()]
    .map(([categoriaId, totalCents]) => {
      const cat = catById.get(categoriaId);
      return { categoriaId, nombre: cat?.nombre ?? "?", emoji: cat?.emoji ?? "❓", totalCents };
    })
    .sort((a, b) => b.totalCents - a.totalCents);
}

export async function getPublicSnapshot(range: { from: Date; to: Date }) {
  const [balanceCents, ingresos, gastos, ingresoTotalCents, gastoTotalCents, porCategoria] = await Promise.all([
    getBalanceCents(),
    listIngresos(range, 500),
    listGastosTacuba(range, 500),
    sumIngresosCents(range),
    sumGastosCents(range),
    gastoPorCategoria(range),
  ]);

  return {
    balanceCents,
    ingresoTotalCents,
    gastoTotalCents,
    porCategoria,
    ingresos: ingresos.map((i) => ({
      fecha: i.fecha,
      montoCents: i.montoCents,
      personaNombre: `${i.persona.emoji} ${i.persona.nombre}`,
      comentario: i.comentario,
    })),
    gastos: gastos.map((g) => ({
      fecha: g.fecha,
      montoCents: g.montoCents,
      categoria: `${g.categoria.emoji} ${g.categoria.nombre}`,
      subcategoria: g.subcategoria ? `${g.subcategoria.emoji ?? ""} ${g.subcategoria.nombre}` : null,
      comentario: g.comentario,
    })),
  };
}

export async function dailyTotals(range: { from: Date; to: Date }): Promise<DailyTotal[]> {
  const [ingresos, gastos] = await Promise.all([
    db.orm.public.Ingreso.select("fecha", "montoCents")
      .where((i) => i.fecha.gte(range.from))
      .where((i) => i.fecha.lte(range.to))
      .all(),
    db.orm.public.GastoTacuba.select("fecha", "montoCents")
      .where((g) => g.fecha.gte(range.from))
      .where((g) => g.fecha.lte(range.to))
      .all(),
  ]);

  const byDate = new Map<string, DailyTotal>();
  const bump = (fecha: Date, field: "ingresoCents" | "gastoCents", amount: number) => {
    const key = dateKey(new Date(fecha));
    const entry = byDate.get(key) ?? { date: key, ingresoCents: 0, gastoCents: 0 };
    entry[field] += amount;
    byDate.set(key, entry);
  };

  for (const i of ingresos) bump(i.fecha, "ingresoCents", i.montoCents);
  for (const g of gastos) bump(g.fecha, "gastoCents", g.montoCents);

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}
