import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";
import StatCard from "@/src/components/StatCard";
import DateField from "@/src/components/DateField";
import NuevoMovimientoButton from "@/src/components/NuevoMovimientoButton";
import MovimientosTabla, { type MovimientoFila } from "./MovimientosTabla";
import { formatDateOnly } from "@/src/lib/date";
import { requireProyecto } from "@/src/lib/proyectos";
import {
  getTotales,
  listCategorias,
  listCortes,
  listMovimientos,
  listParticipantes,
  type MovimientosFiltro,
} from "@/src/lib/queries/proyectos";

const MAX_ROWS = 200;

function parseDateParam(raw: string | undefined, endOfDay: boolean): Date | undefined {
  if (!raw) return undefined;
  const iso = endOfDay ? `${raw}T23:59:59.999Z` : `${raw}T00:00:00.000Z`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function MovimientosPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const proyectoId = Number(id);
  const { proyecto, puedeEditar, puedeAprobar } = await requireProyecto(proyectoId);

  const sp = await searchParams;
  const get = (key: string) => {
    const v = sp[key];
    return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
  };

  const tipoRaw = get("tipo");
  const tipo = tipoRaw === "ingreso" || tipoRaw === "gasto" ? tipoRaw : undefined;
  const categoriaIdRaw = get("categoriaId");
  const categoriaId = categoriaIdRaw && Number.isInteger(Number(categoriaIdRaw)) ? Number(categoriaIdRaw) : undefined;
  const participanteIdRaw = get("participanteId");
  const participanteId =
    participanteIdRaw && Number.isInteger(Number(participanteIdRaw)) ? Number(participanteIdRaw) : undefined;
  const fromStr = get("from");
  const toStr = get("to");
  const fromDate = parseDateParam(fromStr, false);
  const toDate = parseDateParam(toStr, true);

  const filtro: MovimientosFiltro = {
    tipo,
    categoriaId,
    participanteId,
    ...(fromDate || toDate
      ? {
          range: {
            from: fromDate ?? new Date("1900-01-01T00:00:00.000Z"),
            to: toDate ?? new Date("2999-12-31T23:59:59.999Z"),
          },
        }
      : {}),
  };

  const estadoRaw = get("estado");
  const estado =
    estadoRaw === "por_aprobar" || estadoRaw === "aprobado" || estadoRaw === "rechazado" ? estadoRaw : undefined;

  const hasFilters = Boolean(tipo || categoriaId || participanteId || fromStr || toStr || estado);

  const [movimientos, totales, categorias, participantes, cortes] = await Promise.all([
    // la tabla muestra todos los estados; los totales (sin estado) solo suman lo aprobado
    listMovimientos(proyectoId, { ...filtro, estado: estado ?? "todos" }, MAX_ROWS),
    getTotales(proyectoId, filtro),
    listCategorias(proyectoId),
    listParticipantes(proyectoId),
    proyecto.usaCortes ? listCortes(proyectoId) : Promise.resolve([]),
  ]);

  const corteById = new Map(cortes.map((c) => [c.id, c]));
  const basePath = `/proyectos/${proyectoId}/movimientos`;

  const formProps = { proyectoId, dividirGastos: proyecto.dividirGastos, categorias, participantes };
  const nuevoRaw = get("nuevo");
  const nuevo = puedeEditar && (nuevoRaw === "ingreso" || nuevoRaw === "gasto") ? nuevoRaw : undefined;

  const corteLabel = (corteId: number) => {
    const c = corteById.get(corteId);
    if (!c) return `Corte #${corteId}`;
    return c.nombre?.trim() || `Corte ${formatDateOnly(c.startDate)}`;
  };

  const filas: MovimientoFila[] = movimientos.map((m) => {
    const tipoMov = m.tipo === "ingreso" ? "ingreso" : "gasto";
    return {
      id: m.id,
      tipo: tipoMov,
      montoCents: m.montoCents,
      fecha: new Date(m.fecha).toISOString().slice(0, 10),
      categoriaId: m.categoriaId,
      subcategoriaId: m.subcategoriaId,
      participanteId: m.participanteId,
      descripcion: m.descripcion,
      comentario: m.comentario,
      fotoUrl: m.fotoUrl,
      divisionIds: m.divisiones.map((d) => d.participanteId),
      titulo: m.descripcion || m.categoria?.nombre || (tipoMov === "ingreso" ? "Ingreso" : "Gasto"),
      categoriaLabel: m.categoria
        ? `${m.categoria.emoji} ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
        : "Sin categoría",
      participanteLabel: m.participante ? `${m.participante.emoji} ${m.participante.nombre}` : "",
      estado: m.estado,
      creadoPor: m.creadoPor?.name ?? "",
      revisadoPor: m.revisadoPor?.name ?? "",
      corte: m.corteId
        ? { id: m.corteId, label: corteLabel(m.corteId), cerrado: Boolean(corteById.get(m.corteId)?.closedAt) }
        : null,
    };
  });

  return (
    <Stack spacing={2}>
      {/* Encabezado */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}
      >
        <Box>
          <Typography variant="h5">Movimientos</Typography>
          <Typography variant="body2" color="text.secondary">
            {hasFilters
              ? `${movimientos.length} ${movimientos.length === 1 ? "resultado" : "resultados"} con los filtros actuales`
              : `${movimientos.length} ${movimientos.length === 1 ? "movimiento registrado" : "movimientos registrados"}`}
          </Typography>
        </Box>
        {puedeEditar && (
          <NuevoMovimientoButton {...formProps} abrir={Boolean(nuevo)} tipo={nuevo} startIcon={<AddRoundedIcon />}>
            Nuevo movimiento
          </NuevoMovimientoButton>
        )}
      </Stack>

      {/* Totales del filtro */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label={hasFilters ? "Ingresos (filtro)" : "Ingresos"}
            cents={totales.ingresoCents}
            kind="income"
            showSign
            icon={<ArrowUpwardRoundedIcon fontSize="small" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label={hasFilters ? "Gastos (filtro)" : "Gastos"}
            cents={totales.gastoCents}
            kind="expense"
            showSign
            icon={<ArrowDownwardRoundedIcon fontSize="small" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            label={hasFilters ? "Balance (filtro)" : "Balance"}
            cents={totales.balanceCents}
            kind="balance"
            showSign
            icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
          />
        </Grid>
      </Grid>

      {/* Filtros simples */}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <form method="GET" action={basePath}>
          <Grid container spacing={1.5} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField
                key={`tipo-${tipo ?? "all"}`}
                select
                size="small"
                fullWidth
                label="Tipo"
                name="tipo"
                defaultValue={tipo ?? ""}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="ingreso">💚 Ingresos</MenuItem>
                <MenuItem value="gasto">🔴 Gastos</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
              <TextField
                key={`cat-${categoriaId ?? "all"}`}
                select
                size="small"
                fullWidth
                label="Categoría"
                name="categoriaId"
                defaultValue={categoriaId ?? ""}
              >
                <MenuItem value="">Todas</MenuItem>
                {categorias.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.emoji} {c.nombre}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {(proyecto.requiereAprobacion || estado) && (
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  key={`estado-${estado ?? "all"}`}
                  select
                  size="small"
                  fullWidth
                  label="Estado"
                  name="estado"
                  defaultValue={estado ?? ""}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="por_aprobar">Por aprobar</MenuItem>
                  <MenuItem value="aprobado">Aprobados</MenuItem>
                  <MenuItem value="rechazado">Rechazados</MenuItem>
                </TextField>
              </Grid>
            )}

            {participantes.length > 0 && (
              <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                <TextField
                  key={`part-${participanteId ?? "all"}`}
                  select
                  size="small"
                  fullWidth
                  label="Participante"
                  name="participanteId"
                  defaultValue={participanteId ?? ""}
                >
                  <MenuItem value="">Todos</MenuItem>
                  {participantes.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.emoji} {p.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}

            <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
              <DateField key={`from-${fromStr ?? ""}`} size="small" label="Desde" name="from" defaultValue={fromStr} />
            </Grid>

            <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
              <DateField key={`to-${toStr ?? ""}`} size="small" label="Hasta" name="to" defaultValue={toStr} />
            </Grid>

            <Grid size={{ xs: 12, md: "grow" }}>
              <Stack direction="row" spacing={1} sx={{ justifyContent: { xs: "stretch", md: "flex-end" } }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  startIcon={<FilterListRoundedIcon />}
                  sx={{ flex: { xs: 1, md: "none" } }}
                >
                  Filtrar
                </Button>
                {hasFilters && (
                  <LinkButton
                    href={basePath}
                    variant="outlined"
                    color="inherit"
                    size="small"
                    startIcon={<FilterAltOffRoundedIcon />}
                    sx={{ flex: { xs: 1, md: "none" } }}
                  >
                    Limpiar
                  </LinkButton>
                )}
              </Stack>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Estado vacío */}
      {movimientos.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            icon={<ReceiptLongRoundedIcon />}
            title={hasFilters ? "No encontramos movimientos con esos filtros" : "Todavía no hay movimientos"}
            description={
              hasFilters
                ? "Prueba cambiar las fechas o limpiar los filtros para ver todos los registros."
                : "Registra tu primer ingreso o gasto para empezar a llevar el control del proyecto."
            }
            action={
              hasFilters ? (
                <LinkButton href={basePath} variant="outlined" startIcon={<FilterAltOffRoundedIcon />}>
                  Limpiar filtros
                </LinkButton>
              ) : puedeEditar ? (
                <NuevoMovimientoButton {...formProps} startIcon={<AddRoundedIcon />}>
                  Nuevo movimiento
                </NuevoMovimientoButton>
              ) : undefined
            }
          />
        </Paper>
      ) : (
        <>
          <MovimientosTabla
            {...formProps}
            filas={filas}
            puedeEditar={puedeEditar}
            puedeAprobar={puedeAprobar}
            requiereAprobacion={proyecto.requiereAprobacion}
            usaCortes={proyecto.usaCortes}
          />

          {movimientos.length >= MAX_ROWS && (
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
              Mostrando los {MAX_ROWS} movimientos más recientes del filtro. Usa el rango de fechas para ver movimientos anteriores.
            </Typography>
          )}
        </>
      )}
    </Stack>
  );
}
