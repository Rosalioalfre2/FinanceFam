import { requireProyecto } from "@/src/lib/proyectos";
import { getTotales, listCategorias, listMovimientos, listParticipantes } from "@/src/lib/queries/proyectos";
import { puedeRetirar } from "@/src/lib/aprobacion";
import { conSesion } from "@/src/lib/movil";

export const GET = conSesion<{ id: string }>(async (user, params) => {
  const { proyecto, puedeEditar, puedeAprobar } = await requireProyecto(Number(params.id));
  const { id, nombre, emoji, presupuestoCents, dividirGastos, requiereAprobacion } = proyecto;
  const [totales, categorias, participantes, movimientos, porAprobar] = await Promise.all([
    getTotales(id),
    listCategorias(id),
    listParticipantes(id),
    listMovimientos(id, { estado: "todos" }, 200),
    listMovimientos(id, { estado: "por_aprobar" }, 1000),
  ]);
  const nombres = new Map(participantes.map((p) => [p.id, p.nombre]));

  const aJson = (m: (typeof movimientos)[number]) => ({
    id: m.id,
    tipo: m.tipo,
    montoCents: m.montoCents,
    fecha: new Date(m.fecha).toISOString().slice(0, 10),
    descripcion: m.descripcion,
    comentario: m.comentario,
    fotoUrl: m.fotoUrl,
    estado: m.estado,
    categoria: m.categoria
      ? `${m.categoria.emoji} ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
      : null,
    participante: m.participante ? `${m.participante.emoji} ${m.participante.nombre}` : null,
    divididoEntre: m.divisiones.map((d) => nombres.get(d.participanteId)),
    creadoPor: m.creadoPor?.name ?? null,
    revisadoPor: m.revisadoPor?.name ?? null,
    puedeEliminar: puedeEditar && puedeRetirar(m, user.id),
  });

  return Response.json({
    proyecto: { id, nombre, emoji, presupuestoCents, dividirGastos, requiereAprobacion, puedeEditar, puedeAprobar },
    totales,
    categorias: categorias.map(({ id, nombre, emoji, subcategorias }) => ({ id, nombre, emoji, subcategorias })),
    participantes: participantes.map(({ id, nombre, emoji }) => ({ id, nombre, emoji })),
    movimientos: movimientos.map(aJson),
    porAprobar: porAprobar.map(aJson),
  });
});
