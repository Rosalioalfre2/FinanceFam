import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CorteMovimientosList from "@/src/components/CorteMovimientosList";
import ReporteCategorias from "@/src/components/ReporteCategorias";
import ReporteLiquidacion from "@/src/components/ReporteLiquidacion";
import StatCard from "@/src/components/StatCard";
import { formatDateOnly } from "@/src/lib/date";
import { corteDeToken } from "@/src/lib/enlacePublico";
import { gastoPorCategoria, listMovimientos, listParticipantes, sumar } from "@/src/lib/queries/proyectos";
import { db } from "@/src/prisma/db";

export const metadata: Metadata = { title: "Corte · FinanceFam", robots: { index: false, follow: false } };

// Sin sesion: el token firmado es la autorizacion. No se muestran comprobantes ni comentarios.
export default async function CortePublicoPage({ params }: { params: Promise<{ token: string }> }) {
  const corteId = corteDeToken((await params).token);
  if (!corteId) notFound();
  const corte = await db.orm.public.Corte.first({ id: corteId });
  if (!corte) notFound();
  const proyecto = await db.orm.public.Proyecto.first({ id: corte.proyectoId });
  if (!proyecto?.usaCortes) notFound();

  const [movimientos, porCategoria, participantes] = await Promise.all([
    listMovimientos(proyecto.id, { corteId }, 100000),
    gastoPorCategoria(proyecto.id, { corteId }),
    proyecto.dividirGastos ? listParticipantes(proyecto.id) : Promise.resolve([]),
  ]);
  const totales = sumar(movimientos);
  const rango = `${formatDateOnly(corte.startDate)} — ${formatDateOnly(corte.endDate)}`;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5">{corte.nombre || `Corte ${rango}`}</Typography>
          <Typography variant="body2" color="text.secondary">
            {proyecto.emoji} {proyecto.nombre} · {rango} · {movimientos.length}{" "}
            {movimientos.length === 1 ? "movimiento" : "movimientos"}
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <StatCard label="Ingresos" cents={totales.ingresoCents} kind="income" />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <StatCard label="Gastos" cents={totales.gastoCents} kind="expense" />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <StatCard label="Balance" cents={totales.balanceCents} kind="balance" showSign />
          </Grid>
        </Grid>

        {proyecto.dividirGastos && (
          <ReporteLiquidacion movimientos={movimientos} participantes={participantes} titulo="Quién le debe a quién" />
        )}

        <ReporteCategorias categorias={porCategoria} titulo="Gasto por categoría" />

        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack spacing={2}>
            <Typography variant="h6">Movimientos</Typography>
            <CorteMovimientosList
              dividirGastos={proyecto.dividirGastos}
              movimientos={movimientos.map((m) => ({
                id: m.id,
                tipo: m.tipo,
                montoCents: m.montoCents,
                fecha: new Date(m.fecha).toISOString(),
                descripcion: m.descripcion,
                comentario: null,
                categoriaLabel: m.categoria
                  ? `${m.categoria.emoji} ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
                  : null,
                participanteLabel: m.participante ? `${m.participante.emoji} ${m.participante.nombre}` : null,
                divisionesCount: m.divisiones.length,
              }))}
            />
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
