import { db } from "@/src/prisma/db";
import { dateKey } from "@/src/lib/period";
import type { EstadoMovimiento } from "@/src/lib/aprobacion";

// Todas las consultas reciben proyectoId: el llamador ya paso por requireProyecto().
// shortcut: agregaciones en JS sobre filas del rango, suficiente para escala familiar;
// pasar a GROUP BY si un proyecto supera ~50k movimientos.

export type Rango = { from: Date; to: Date };
export type CategoriaTotal = {
  categoriaId: number | null;
  nombre: string;
  emoji: string;
  totalCents: number;
  presupuestoCents: number | null;
};
export type DailyTotal = { date: string; ingresoCents: number; gastoCents: number };

export async function listCategorias(proyectoId: number) {
  return db.orm.public.Categoria.where((c) => c.proyectoId.eq(proyectoId))
    .orderBy((c) => c.nombre.asc())
    .include("subcategorias", (s) => s.select("id", "nombre", "emoji").orderBy((sc) => sc.nombre.asc()))
    .all();
}

export async function listParticipantes(proyectoId: number) {
  return db.orm.public.Participante.where((p) => p.proyectoId.eq(proyectoId))
    .orderBy((p) => p.nombre.asc())
    .all();
}

export async function listMiembros(proyectoId: number) {
  return db.orm.public.MiembroProyecto.where((m) => m.proyectoId.eq(proyectoId))
    .include("user", (u) => u.select("id", "name", "username"))
    .all();
}

export type MovimientosFiltro = {
  tipo?: "ingreso" | "gasto";
  categoriaId?: number;
  participanteId?: number;
  corteId?: number;
  sinCorte?: boolean;
  range?: Rango;
  /** Por defecto solo lo aprobado: totales, reportes y cortes nunca suman lo pendiente ni lo rechazado. */
  estado?: EstadoMovimiento | "todos";
};

function filtrar(proyectoId: number, filtro: MovimientosFiltro) {
  let q = db.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId));
  const { tipo, categoriaId, participanteId, corteId, sinCorte, range, estado = "aprobado" } = filtro;
  if (estado !== "todos") q = q.where((m) => m.estado.eq(estado));
  if (tipo) q = q.where((m) => m.tipo.eq(tipo));
  if (categoriaId) q = q.where((m) => m.categoriaId.eq(categoriaId));
  if (participanteId) q = q.where((m) => m.participanteId.eq(participanteId));
  if (corteId) q = q.where((m) => m.corteId.eq(corteId));
  if (sinCorte) q = q.where((m) => m.corteId.isNull());
  if (range) q = q.where((m) => m.fecha.gte(range.from)).where((m) => m.fecha.lte(range.to));
  return q;
}

export async function listMovimientos(proyectoId: number, filtro: MovimientosFiltro = {}, take = 100) {
  return filtrar(proyectoId, filtro)
    .orderBy((m) => m.fecha.desc())
    .limit(take)
    .include("categoria", (c) => c.select("id", "nombre", "emoji"))
    .include("subcategoria", (s) => s.select("id", "nombre", "emoji"))
    .include("participante", (p) => p.select("id", "nombre", "emoji"))
    .include("divisiones", (d) => d.select("participanteId"))
    .include("creadoPor", (u) => u.select("id", "name"))
    .include("revisadoPor", (u) => u.select("id", "name"))
    .all();
}

/** Solo las columnas que se suman: sin joins ni tope, para totales y agregados. */
export async function listMontos(proyectoId: number, filtro: MovimientosFiltro = {}) {
  return filtrar(proyectoId, filtro).select("tipo", "montoCents", "fecha", "categoriaId", "corteId").all();
}

/** Devuelve el movimiento solo si pertenece al proyecto (evita acceso cruzado por id). */
export async function getMovimiento(proyectoId: number, id: number) {
  return db.orm.public.Movimiento.where((m) => m.proyectoId.eq(proyectoId))
    .where((m) => m.id.eq(id))
    .include("divisiones", (d) => d.select("participanteId"))
    .first();
}

export async function listCortes(proyectoId: number) {
  return db.orm.public.Corte.where((c) => c.proyectoId.eq(proyectoId))
    .orderBy((c) => c.startDate.desc())
    .include("createdBy", (u) => u.select("id", "name"))
    .all();
}

export async function getCorte(proyectoId: number, id: number) {
  return db.orm.public.Corte.where((c) => c.proyectoId.eq(proyectoId))
    .where((c) => c.id.eq(id))
    .first();
}

export type Totales = { ingresoCents: number; gastoCents: number; balanceCents: number };

export function sumar(movs: { tipo: string; montoCents: number }[]): Totales {
  let ingresoCents = 0;
  let gastoCents = 0;
  for (const m of movs) {
    if (m.tipo === "ingreso") ingresoCents += m.montoCents;
    else gastoCents += m.montoCents;
  }
  return { ingresoCents, gastoCents, balanceCents: ingresoCents - gastoCents };
}

/** Totales de todo el proyecto (sin rango), o de un rango/corte si se pasa filtro. */
export async function getTotales(proyectoId: number, filtro: MovimientosFiltro = {}): Promise<Totales> {
  return sumar(await listMontos(proyectoId, filtro));
}

/** Gasto por categoria, con presupuesto de la categoria para medir avance. */
export async function gastoPorCategoria(proyectoId: number, filtro: MovimientosFiltro = {}): Promise<CategoriaTotal[]> {
  const [movs, categorias] = await Promise.all([listMontos(proyectoId, filtro), listCategorias(proyectoId)]);
  return agruparPorCategoria(movs, categorias);
}

function agruparPorCategoria(
  movs: Awaited<ReturnType<typeof listMontos>>,
  categorias: Awaited<ReturnType<typeof listCategorias>>,
): CategoriaTotal[] {
  const totals = new Map<number | null, number>();
  for (const m of movs) if (m.tipo === "gasto") totals.set(m.categoriaId, (totals.get(m.categoriaId) ?? 0) + m.montoCents);
  const out: CategoriaTotal[] = categorias.map((c) => ({
    categoriaId: c.id,
    nombre: c.nombre,
    emoji: c.emoji,
    totalCents: totals.get(c.id) ?? 0,
    presupuestoCents: c.presupuestoCents ?? null,
  }));
  const sinCategoria = totals.get(null);
  if (sinCategoria) {
    out.push({ categoriaId: null, nombre: "Sin categoria", emoji: "❔", totalCents: sinCategoria, presupuestoCents: null });
  }
  return out.sort((a, b) => b.totalCents - a.totalCents);
}

export async function dailyTotals(proyectoId: number, filtro: MovimientosFiltro = {}): Promise<DailyTotal[]> {
  const movs = await listMontos(proyectoId, filtro);
  const byDate = new Map<string, DailyTotal>();
  for (const m of movs) {
    const key = dateKey(new Date(m.fecha));
    const e = byDate.get(key) ?? { date: key, ingresoCents: 0, gastoCents: 0 };
    if (m.tipo === "ingreso") e.ingresoCents += m.montoCents;
    else e.gastoCents += m.montoCents;
    byDate.set(key, e);
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Resumen del proyecto: totales, presupuesto y avance (gastado vs presupuestado). */
export async function getResumen(proyectoId: number, presupuestoCents: number | null, filtro: MovimientosFiltro = {}) {
  const [movs, categorias] = await Promise.all([listMontos(proyectoId, filtro), listCategorias(proyectoId)]);
  const totales = sumar(movs);
  const porCategoria = agruparPorCategoria(movs, categorias);
  const avancePct = presupuestoCents ? Math.round((totales.gastoCents / presupuestoCents) * 100) : null;
  return { ...totales, presupuestoCents, disponibleCents: presupuestoCents == null ? null : presupuestoCents - totales.gastoCents, avancePct, porCategoria };
}
