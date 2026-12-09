import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PreviewRoundedIcon from "@mui/icons-material/PreviewRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import { requireProyecto } from "@/src/lib/proyectos";
import { listMovimientos, sumar } from "@/src/lib/queries/proyectos";
import { crearCorteAction } from "@/src/lib/actions/proyectos";
import { formatDateOnly } from "@/src/lib/date";
import { dateKey } from "@/src/lib/period";
import AmountText from "@/src/components/AmountText";
import CorteDesactivado from "@/src/components/CorteDesactivado";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";
import StatCard from "@/src/components/StatCard";

export default async function NuevoCorteProyectoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const proyectoId = Number(id);
  const { proyecto, puedeEditar, esDueno } = await requireProyecto(proyectoId);

  if (!proyecto.usaCortes) {
    return <CorteDesactivado proyectoId={proyecto.id} esDueno={esDueno} />;
  }

  if (!puedeEditar) {
    return (
      <Stack spacing={2}>
        <Alert severity="warning">
          Tu rol en este proyecto es de solo lectura. No tienes permiso para crear cortes.
        </Alert>
        <Box>
          <LinkButton
            href={`/proyectos/${proyectoId}/cortes`}
            variant="outlined"
            startIcon={<ArrowBackRoundedIcon />}
          >
            Volver a cortes
          </LinkButton>
        </Box>
      </Stack>
    );
  }

  const nombre = typeof sp.nombre === "string" ? sp.nombre.trim() : "";
  const startDate = typeof sp.startDate === "string" ? sp.startDate : "";
  const endDate = typeof sp.endDate === "string" ? sp.endDate : "";

  const now = new Date();
  const defaultStart = dateKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
  const defaultEnd = dateKey(now);

  const from = startDate ? new Date(startDate) : null;
  const to = endDate ? new Date(endDate) : null;
  const rangeValid = Boolean(
    from && to && !Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && from <= to,
  );

  const pendientesEnRango = rangeValid
    ? await listMovimientos(proyectoId, { sinCorte: true, range: { from: from!, to: to! } }, 10000)
    : [];
  const totales = sumar(pendientesEnRango);

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <LinkButton
          href={`/proyectos/${proyectoId}/cortes`}
          variant="text"
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
        >
          Cortes
        </LinkButton>
      </Stack>

      <Box>
        <Typography variant="h5">Nuevo corte</Typography>
        <Typography variant="body2" color="text.secondary">
          Elige un rango de fechas para revisar qué movimientos pendientes se incluirán antes de cerrar el corte.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
        <form method="get">
          <Stack spacing={2}>
            <TextField
              label="Nombre del corte (opcional)"
              name="nombre"
              defaultValue={nombre}
              placeholder="Ej. Quincena 1 de enero, Mes de marzo..."
              fullWidth
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Desde"
                name="startDate"
                type="date"
                defaultValue={startDate || defaultStart}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Hasta"
                name="endDate"
                type="date"
                defaultValue={endDate || defaultEnd}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>
            <Box>
              <Button type="submit" variant="contained" startIcon={<PreviewRoundedIcon />}>
                Previsualizar movimientos
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>

      {startDate && endDate && !rangeValid && (
        <Alert severity="error">
          El rango de fechas no es válido. La fecha &quot;Desde&quot; debe ser anterior o igual a &quot;Hasta&quot;.
        </Alert>
      )}

      {rangeValid && (
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h6">
              Vista previa: {nombre || `${formatDateOnly(from!)} — ${formatDateOnly(to!)}`}
            </Typography>
            {nombre && (
              <Typography variant="body2" color="text.secondary">
                {formatDateOnly(from!)} — {formatDateOnly(to!)}
              </Typography>
            )}
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                label="Ingresos incluidos"
                cents={totales.ingresoCents}
                kind="income"
                icon={<TrendingUpRoundedIcon fontSize="small" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                label="Gastos incluidos"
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
                subtitle={`${pendientesEnRango.length} ${pendientesEnRango.length === 1 ? "movimiento" : "movimientos"}`}
                icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
              />
            </Grid>
          </Grid>

          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="subtitle1" sx={{ mb: 1.5 }}>
              Movimientos sin corte en este rango ({pendientesEnRango.length})
            </Typography>

            {pendientesEnRango.length === 0 ? (
              <EmptyState
                compact
                title="No hay movimientos pendientes en estas fechas"
                description="Todos los movimientos de este periodo ya tienen corte o todavía no has registrado ninguno. Prueba con otro rango de fechas."
              />
            ) : (
              <Stack divider={<Divider flexItem />} spacing={0}>
                {pendientesEnRango.map((m) => {
                  const isIngreso = m.tipo === "ingreso";
                  const categoriaLabel = m.categoria
                    ? `${m.categoria.emoji} ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
                    : null;
                  const titulo = m.descripcion || categoriaLabel || (isIngreso ? "Ingreso" : "Gasto");

                  return (
                    <Stack
                      key={m.id}
                      direction="row"
                      spacing={1.5}
                      sx={{ py: 1.25, alignItems: "center", justifyContent: "space-between" }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {titulo}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" component="div">
                          {formatDateOnly(m.fecha)}
                          {categoriaLabel && m.descripcion ? ` · ${categoriaLabel}` : ""}
                          {m.participante ? ` · ${m.participante.emoji} ${m.participante.nombre}` : ""}
                        </Typography>
                      </Box>
                      <AmountText
                        cents={m.montoCents}
                        kind={isIngreso ? "income" : "expense"}
                        showSign
                        variant="body2"
                      />
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </Paper>

          {pendientesEnRango.length > 0 && (
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: "background.default" }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
              >
                <Typography variant="body2" color="text.secondary">
                  Al confirmar, estos {pendientesEnRango.length}{" "}
                  {pendientesEnRango.length === 1 ? "movimiento quedará" : "movimientos quedarán"} cerrados dentro del
                  corte. Si luego necesitas corregirlo, podrás revertir el corte.
                </Typography>
                <form action={crearCorteAction}>
                  <input type="hidden" name="proyectoId" value={proyectoId} />
                  <input type="hidden" name="nombre" value={nombre} />
                  <input type="hidden" name="startDate" value={startDate} />
                  <input type="hidden" name="endDate" value={endDate} />
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<CheckCircleRoundedIcon />}
                    sx={{ whiteSpace: "nowrap", width: { xs: "100%", sm: "auto" } }}
                  >
                    Confirmar y cerrar corte
                  </Button>
                </form>
              </Stack>
            </Paper>
          )}
        </Stack>
      )}
    </Stack>
  );
}
