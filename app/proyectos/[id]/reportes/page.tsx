import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import { requireProyecto } from "@/src/lib/proyectos";
import {
  dailyTotals,
  getCorte,
  getResumen,
  listCortes,
  listMovimientos,
  listParticipantes,
  type MovimientosFiltro,
} from "@/src/lib/queries/proyectos";
import { formatDateOnly } from "@/src/lib/date";
import { formatCents } from "@/src/lib/money";
import AmountText from "@/src/components/AmountText";
import CalendarHeatmap from "@/src/components/charts/CalendarHeatmap";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";
import LinkChip from "@/src/components/LinkChip";
import ReporteCategorias from "@/src/components/ReporteCategorias";
import ReporteCorteSelector from "@/src/components/ReporteCorteSelector";
import ReporteLiquidacion from "@/src/components/ReporteLiquidacion";
import StatCard from "@/src/components/StatCard";

type PeriodoKey = "7d" | "30d" | "mes" | "anio" | "todo" | "corte";

const PERIODOS_BASE: { key: Exclude<PeriodoKey, "corte">; label: string }[] = [
  { key: "7d", label: "7 días" },
  { key: "30d", label: "30 días" },
  { key: "mes", label: "Mes actual" },
  { key: "anio", label: "Año actual" },
  { key: "todo", label: "Todo" },
];

function parsePeriodo(raw: string | string[] | undefined, usaCortes: boolean): PeriodoKey {
  const val = typeof raw === "string" ? raw : "";
  if (val === "7d" || val === "30d" || val === "mes" || val === "anio" || val === "todo") return val;
  if (val === "corte" && usaCortes) return "corte";
  return "mes";
}

function rangoDePeriodo(periodo: Exclude<PeriodoKey, "corte" | "todo">): { from: Date; to: Date } {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();
  const to = new Date(Date.UTC(y, m, d, 23, 59, 59, 999));

  if (periodo === "7d") {
    return { from: new Date(Date.UTC(y, m, d - 6, 0, 0, 0, 0)), to };
  }
  if (periodo === "30d") {
    return { from: new Date(Date.UTC(y, m, d - 29, 0, 0, 0, 0)), to };
  }
  if (periodo === "mes") {
    return { from: new Date(Date.UTC(y, m, 1, 0, 0, 0, 0)), to };
  }
  return { from: new Date(Date.UTC(y, 0, 1, 0, 0, 0, 0)), to };
}

export default async function ReportesProyectoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const proyectoId = Number(id);

  const { proyecto } = await requireProyecto(proyectoId);
  const periodo = parsePeriodo(sp.periodo, proyecto.usaCortes);

  const cortes = proyecto.usaCortes ? await listCortes(proyectoId) : [];

  let filtro: MovimientosFiltro = {};
  let subtituloPeriodo = "Todo el historial";
  let heatmapFrom: Date | null = null;
  let heatmapTo: Date | null = null;
  let selectedCorteId: number | null = null;
  let corteInvalido = false;

  if (periodo === "corte") {
    const rawCorteId = typeof sp.corteId === "string" ? Number(sp.corteId) : cortes[0]?.id;
    if (rawCorteId && Number.isInteger(rawCorteId)) {
      const corte = await getCorte(proyectoId, rawCorteId);
      if (corte) {
        selectedCorteId = corte.id;
        filtro = { corteId: corte.id };
        const rangoTexto = `${formatDateOnly(corte.startDate)} — ${formatDateOnly(corte.endDate)}`;
        subtituloPeriodo = corte.nombre ? `${corte.nombre} (${rangoTexto})` : `Corte ${rangoTexto}`;
        heatmapFrom = new Date(corte.startDate);
        heatmapTo = new Date(corte.endDate);
      } else {
        corteInvalido = true;
      }
    }
  } else if (periodo !== "todo") {
    const range = rangoDePeriodo(periodo);
    filtro = { range };
    heatmapFrom = range.from;
    heatmapTo = range.to;
    subtituloPeriodo = `${formatDateOnly(range.from)} — ${formatDateOnly(range.to)}`;
  }

  const sinCorteDisponible = periodo === "corte" && (cortes.length === 0 || corteInvalido);

  const [resumen, diario, gastosPeriodo, participantes] = sinCorteDisponible
    ? [null, [], [], []]
    : await Promise.all([
        getResumen(proyectoId, proyecto.presupuestoCents ?? null, filtro),
        dailyTotals(proyectoId, filtro),
        proyecto.dividirGastos
          ? listMovimientos(proyectoId, { ...filtro, tipo: "gasto" }, 100000)
          : Promise.resolve([]),
        proyecto.dividirGastos ? listParticipantes(proyectoId) : Promise.resolve([]),
      ]);

  if (periodo === "todo" && diario.length > 0) {
    heatmapFrom = new Date(diario[0]!.date);
    heatmapTo = new Date(diario[diario.length - 1]!.date);
  }

  const presupuestoTotal = proyecto.presupuestoCents;
  const tienePresupuesto = presupuestoTotal != null && presupuestoTotal > 0;
  const avancePct = resumen?.avancePct ?? 0;
  const progresoColor = avancePct >= 100 ? "error" : avancePct >= 80 ? "warning" : "success";

  const diasRecientes = [...diario].reverse().slice(0, 10);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">Reportes</Typography>
        <Typography variant="body2" color="text.secondary">
          {proyecto.emoji} {proyecto.nombre} · {subtituloPeriodo}
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
            {PERIODOS_BASE.map((p) => (
              <LinkChip
                key={p.key}
                href={`/proyectos/${proyectoId}/reportes?periodo=${p.key}`}
                label={p.label}
                color={periodo === p.key ? "primary" : "default"}
                variant={periodo === p.key ? "filled" : "outlined"}
              />
            ))}
            {proyecto.usaCortes && (
              <LinkChip
                href={`/proyectos/${proyectoId}/reportes?periodo=corte`}
                label="Por corte"
                color={periodo === "corte" ? "primary" : "default"}
                variant={periodo === "corte" ? "filled" : "outlined"}
              />
            )}
          </Stack>

          {periodo === "corte" && cortes.length > 0 && selectedCorteId != null && (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
            >
              <ReporteCorteSelector
                proyectoId={proyectoId}
                selectedId={selectedCorteId}
                cortes={cortes.map((c) => {
                  const rango = `${formatDateOnly(c.startDate)} — ${formatDateOnly(c.endDate)}`;
                  return { id: c.id, label: c.nombre ? `${c.nombre} (${rango})` : rango };
                })}
              />
              <LinkButton href={`/proyectos/${proyectoId}/cortes/${selectedCorteId}`} variant="outlined" size="small">
                Ver detalle del corte
              </LinkButton>
            </Stack>
          )}
        </Stack>
      </Paper>

      {periodo === "corte" && cortes.length === 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <EmptyState
            icon={<EventRepeatRoundedIcon />}
            title="Todavía no hay cortes creados"
            description="Crea un corte primero o elige otro periodo arriba para ver tus reportes."
            action={
              <LinkButton href={`/proyectos/${proyectoId}/cortes`} variant="contained">
                Ir a cortes
              </LinkButton>
            }
          />
        </Paper>
      )}

      {corteInvalido && <Alert severity="error">El corte seleccionado no existe o fue revertido.</Alert>}

      {resumen && (
        <>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                label="Ingresos"
                cents={resumen.ingresoCents}
                kind="income"
                icon={<TrendingUpRoundedIcon fontSize="small" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                label="Gastos"
                cents={resumen.gastoCents}
                kind="expense"
                icon={<TrendingDownRoundedIcon fontSize="small" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                label="Balance"
                cents={resumen.balanceCents}
                kind="balance"
                showSign
                icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
              />
            </Grid>
          </Grid>

          {tienePresupuesto && (
            <Card>
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    sx={{ justifyContent: "space-between", alignItems: { sm: "baseline" } }}
                  >
                    <Typography variant="h6">Presupuesto del proyecto</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                      Gastado <strong>{formatCents(resumen.gastoCents)}</strong> de{" "}
                      <strong>{formatCents(presupuestoTotal)}</strong> ({avancePct}%)
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, avancePct)}
                    color={progresoColor}
                    sx={{ height: 10, borderRadius: 99 }}
                  />

                  <Typography
                    variant="body2"
                    color={resumen.disponibleCents != null && resumen.disponibleCents < 0 ? "error.main" : "text.secondary"}
                  >
                    {resumen.disponibleCents != null && resumen.disponibleCents >= 0
                      ? `Te quedan ${formatCents(resumen.disponibleCents)} disponibles de presupuesto.`
                      : `Has excedido el presupuesto por ${formatCents(-(resumen.disponibleCents ?? 0))}.`}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          )}

          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack spacing={3}>
              <Typography variant="h6">Ingresos vs gastos por día</Typography>

              {diario.length === 0 ? (
                <EmptyState
                  compact
                  icon={<CalendarTodayRoundedIcon fontSize="small" />}
                  title="Sin actividad en este periodo"
                  description="No hay ingresos ni gastos registrados en las fechas seleccionadas."
                />
              ) : (
                <>
                  {heatmapFrom && heatmapTo && (
                    <Stack spacing={3}>
                      <CalendarHeatmap
                        title="Ingresos por día"
                        hue="blue"
                        from={heatmapFrom}
                        to={heatmapTo}
                        data={diario.map((d) => ({ date: d.date, value: d.ingresoCents }))}
                      />
                      <CalendarHeatmap
                        title="Gastos por día"
                        hue="orange"
                        from={heatmapFrom}
                        to={heatmapTo}
                        data={diario.map((d) => ({ date: d.date, value: d.gastoCents }))}
                      />
                    </Stack>
                  )}

                  <Divider />

                  <Stack spacing={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {diario.length > 10
                        ? `Últimos 10 días con movimiento (de ${diario.length} días)`
                        : `Resumen por día (${diario.length} ${diario.length === 1 ? "día" : "días"})`}
                    </Typography>
                    <Stack divider={<Divider flexItem />} spacing={0}>
                      {diasRecientes.map((d) => (
                        <Stack
                          key={d.date}
                          direction="row"
                          spacing={1.5}
                          sx={{ py: 1, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {formatDateOnly(d.date)}
                          </Typography>
                          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                            {d.ingresoCents > 0 && (
                              <AmountText cents={d.ingresoCents} kind="income" showSign variant="body2" />
                            )}
                            {d.gastoCents > 0 && (
                              <AmountText cents={d.gastoCents} kind="expense" showSign variant="body2" />
                            )}
                          </Stack>
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                </>
              )}
            </Stack>
          </Paper>

          <ReporteCategorias
            categorias={resumen.porCategoria}
            titulo="Gasto por categoría"
            mostrarPresupuestos
          />

          {proyecto.dividirGastos && (
            <ReporteLiquidacion
              movimientos={gastosPeriodo}
              participantes={participantes}
              titulo="Liquidación del periodo: quién le debe a quién"
            />
          )}
        </>
      )}
    </Stack>
  );
}
