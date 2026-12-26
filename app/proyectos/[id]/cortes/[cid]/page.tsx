import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import UndoRoundedIcon from "@mui/icons-material/UndoRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import { requireProyecto } from "@/src/lib/proyectos";
import {
  gastoPorCategoria,
  getCorte,
  listMovimientos,
  listParticipantes,
  sumar,
} from "@/src/lib/queries/proyectos";
import { agregarPendientesACorteAction, revertirCorteAction } from "@/src/lib/actions/proyectos";
import { formatDateOnly } from "@/src/lib/date";
import { rutaPublicaCorte } from "@/src/lib/enlacePublico";
import ConfirmForm from "@/src/components/ConfirmForm";
import CopiarEnlaceButton from "@/src/components/CopiarEnlaceButton";
import CorteDesactivado from "@/src/components/CorteDesactivado";
import CorteMovimientosList from "@/src/components/CorteMovimientosList";
import CortePendientesCheckboxes from "@/src/components/CortePendientesCheckboxes";
import LinkButton from "@/src/components/LinkButton";
import ReporteCategorias from "@/src/components/ReporteCategorias";
import ReporteLiquidacion from "@/src/components/ReporteLiquidacion";
import StatCard from "@/src/components/StatCard";
import AccionForm from "@/src/components/AccionForm";

export default async function CorteDetalleProyectoPage({
  params,
}: {
  params: Promise<{ id: string; cid: string }>;
}) {
  const { id, cid } = await params;
  const proyectoId = Number(id);
  const corteId = Number(cid);

  const { proyecto, puedeEditar, esDueno } = await requireProyecto(proyectoId);

  if (!proyecto.usaCortes) {
    return <CorteDesactivado proyectoId={proyecto.id} esDueno={esDueno} />;
  }

  if (!Number.isInteger(corteId)) notFound();
  const corte = await getCorte(proyectoId, corteId);
  if (!corte) notFound();

  const [movimientos, porCategoria, pendientes, participantes] = await Promise.all([
    listMovimientos(proyectoId, { corteId }, 100000),
    gastoPorCategoria(proyectoId, { corteId }),
    puedeEditar ? listMovimientos(proyectoId, { sinCorte: true }, 1000) : Promise.resolve([]),
    proyecto.dividirGastos ? listParticipantes(proyectoId) : Promise.resolve([]),
  ]);

  const totales = sumar(movimientos);
  const rangoTexto = `${formatDateOnly(corte.startDate)} — ${formatDateOnly(corte.endDate)}`;

  const movItems = movimientos.map((m) => ({
    id: m.id,
    tipo: m.tipo,
    montoCents: m.montoCents,
    fecha: new Date(m.fecha).toISOString(),
    descripcion: m.descripcion,
    comentario: m.comentario,
    categoriaLabel: m.categoria
      ? `${m.categoria.emoji} ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
      : null,
    participanteLabel: m.participante ? `${m.participante.emoji} ${m.participante.nombre}` : null,
    divisionesCount: m.divisiones.length,
  }));

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <LinkButton
          href={`/proyectos/${proyectoId}/cortes`}
          variant="text"
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
        >
          Todos los cortes
        </LinkButton>
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}
      >
        <Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Typography variant="h5">{corte.nombre || `Corte ${rangoTexto}`}</Typography>
            <Chip
              size="small"
              label={corte.closedAt ? "Cerrado" : "Abierto"}
              color={corte.closedAt ? "default" : "primary"}
              variant="outlined"
            />
          </Stack>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.5, color: "text.secondary" }}>
            <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />
            <Typography variant="body2" color="text.secondary">
              {rangoTexto} · {movimientos.length} {movimientos.length === 1 ? "movimiento" : "movimientos"}
            </Typography>
          </Stack>
        </Box>

        {puedeEditar && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <CopiarEnlaceButton path={rutaPublicaCorte(corte.id)} />
            <ConfirmForm
              action={revertirCorteAction}
              ok="Corte revertido"
              confirmMessage="¿Revertir este corte? Los movimientos volverán a quedar pendientes (sin corte) y este corte se eliminará."
            >
              <input type="hidden" name="proyectoId" value={proyectoId} />
              <input type="hidden" name="id" value={corte.id} />
              <Button
                type="submit"
                color="error"
                variant="outlined"
                startIcon={<UndoRoundedIcon />}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                Revertir corte
              </Button>
            </ConfirmForm>
          </Stack>
        )}
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label="Ingresos del corte"
            cents={totales.ingresoCents}
            kind="income"
            icon={<TrendingUpRoundedIcon fontSize="small" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label="Gastos del corte"
            cents={totales.gastoCents}
            kind="expense"
            icon={<TrendingDownRoundedIcon fontSize="small" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label="Balance del corte"
            cents={totales.balanceCents}
            kind="balance"
            showSign
            icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
          />
        </Grid>
      </Grid>

      {proyecto.dividirGastos && (
        <ReporteLiquidacion
          movimientos={movimientos}
          participantes={participantes}
          titulo="Liquidación del corte: quién le debe a quién"
        />
      )}

      <ReporteCategorias categorias={porCategoria} titulo="Gasto por categoría en este corte" />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack spacing={2}>
          <Typography variant="h6">Movimientos del corte</Typography>
          <CorteMovimientosList movimientos={movItems} dividirGastos={proyecto.dividirGastos} />
        </Stack>
      </Paper>

      {puedeEditar && pendientes.length > 0 && (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack spacing={2}>
            <Box>
              <Typography variant="h6">Agregar movimientos pendientes a este corte</Typography>
              <Typography variant="body2" color="text.secondary">
                Selecciona movimientos que todavía no tienen corte si deseas incluirlos aquí.
              </Typography>
            </Box>
            <AccionForm action={agregarPendientesACorteAction} ok="Movimientos agregados">
              <input type="hidden" name="proyectoId" value={proyectoId} />
              <input type="hidden" name="corteId" value={corte.id} />
              <CortePendientesCheckboxes movimientos={pendientes} />
            </AccionForm>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
