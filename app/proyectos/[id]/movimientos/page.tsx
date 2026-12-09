import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";
import LinkChip from "@/src/components/LinkChip";
import LinkIconButton from "@/src/components/LinkIconButton";
import MovimientoDeleteButton from "@/src/components/MovimientoDeleteButton";
import StatCard from "@/src/components/StatCard";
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
  const { proyecto, puedeEditar } = await requireProyecto(proyectoId);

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

  const hasFilters = Boolean(tipo || categoriaId || participanteId || fromStr || toStr);

  const [movimientos, totales, categorias, participantes, cortes] = await Promise.all([
    listMovimientos(proyectoId, filtro, MAX_ROWS),
    getTotales(proyectoId, filtro),
    listCategorias(proyectoId),
    listParticipantes(proyectoId),
    proyecto.usaCortes ? listCortes(proyectoId) : Promise.resolve([]),
  ]);

  const corteById = new Map(cortes.map((c) => [c.id, c]));
  const basePath = `/proyectos/${proyectoId}/movimientos`;

  const corteLabel = (corteId: number) => {
    const c = corteById.get(corteId);
    if (!c) return `Corte #${corteId}`;
    return c.nombre?.trim() || `Corte ${formatDateOnly(c.startDate)}`;
  };

  return (
    <Stack spacing={3}>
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
          <LinkButton href={`${basePath}/new`} variant="contained" startIcon={<AddRoundedIcon />}>
            Nuevo movimiento
          </LinkButton>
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
              <TextField
                key={`from-${fromStr ?? ""}`}
                size="small"
                fullWidth
                label="Desde"
                name="from"
                type="date"
                defaultValue={fromStr ?? ""}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>

            <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
              <TextField
                key={`to-${toStr ?? ""}`}
                size="small"
                fullWidth
                label="Hasta"
                name="to"
                type="date"
                defaultValue={toStr ?? ""}
                slotProps={{ inputLabel: { shrink: true } }}
              />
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
                <LinkButton href={`${basePath}/new`} variant="contained" startIcon={<AddRoundedIcon />}>
                  Nuevo movimiento
                </LinkButton>
              ) : undefined
            }
          />
        </Paper>
      ) : (
        <>
          {/* Vista móvil: tarjetas */}
          <Stack spacing={1.5} sx={{ display: { xs: "flex", md: "none" } }}>
            {movimientos.map((m) => {
              const isIngreso = m.tipo === "ingreso";
              const corte = m.corteId ? corteById.get(m.corteId) : undefined;
              const enCorteCerrado = Boolean(corte?.closedAt);
              const titulo =
                m.descripcion ||
                (m.categoria ? m.categoria.nombre : isIngreso ? "Ingreso" : "Gasto");
              const emoji = m.categoria?.emoji ?? (isIngreso ? "💵" : "💸");

              return (
                <Card key={m.id}>
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    <Stack spacing={1.25}>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", minWidth: 0, flex: 1 }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2.5,
                              bgcolor: "action.hover",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "1.25rem",
                              flexShrink: 0,
                            }}
                          >
                            {emoji}
                          </Box>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              component="a"
                              href={`${basePath}/${m.id}`}
                              variant="subtitle2"
                              sx={{
                                display: "block",
                                color: "text.primary",
                                textDecoration: "none",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {titulo}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatDateOnly(m.fecha)}
                              {m.categoria
                                ? ` · ${m.categoria.nombre}${m.subcategoria ? ` / ${m.subcategoria.nombre}` : ""}`
                                : ""}
                            </Typography>
                          </Box>
                        </Stack>

                        <AmountText
                          cents={m.montoCents}
                          kind={isIngreso ? "income" : "expense"}
                          showSign
                          variant="subtitle1"
                          sx={{ fontWeight: 800, flexShrink: 0 }}
                        />
                      </Stack>

                      {m.comentario && (
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.84rem" }}>
                          {m.comentario}
                        </Typography>
                      )}

                      <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 0.75, alignItems: "center" }}>
                        {m.participante && (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={`${m.participante.emoji} ${m.participante.nombre}`}
                          />
                        )}
                        {proyecto.dividirGastos && !isIngreso && m.divisiones.length > 0 && (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={`÷ ${m.divisiones.length}`}
                          />
                        )}
                        {m.corteId &&
                          (proyecto.usaCortes ? (
                            <LinkChip
                              href={`/proyectos/${proyectoId}/cortes/${m.corteId}`}
                              size="small"
                              color={enCorteCerrado ? "default" : "info"}
                              icon={enCorteCerrado ? <LockRoundedIcon sx={{ fontSize: 14 }} /> : undefined}
                              label={corteLabel(m.corteId)}
                            />
                          ) : (
                            <Chip
                              size="small"
                              icon={enCorteCerrado ? <LockRoundedIcon sx={{ fontSize: 14 }} /> : undefined}
                              label={corteLabel(m.corteId)}
                            />
                          ))}
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center", justifyContent: "space-between", pt: 0.25 }}
                      >
                        {m.fotoUrl ? (
                          <Box
                            component="a"
                            href={m.fotoUrl}
                            target="_blank"
                            rel="noreferrer"
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 1,
                              textDecoration: "none",
                              color: "primary.main",
                              fontSize: "0.82rem",
                              fontWeight: 600,
                            }}
                          >
                            <Box
                              component="img"
                              src={m.fotoUrl}
                              alt="Comprobante"
                              sx={{
                                width: 34,
                                height: 34,
                                borderRadius: 1.5,
                                objectFit: "cover",
                                border: 1,
                                borderColor: "divider",
                              }}
                            />
                            Ver comprobante
                          </Box>
                        ) : (
                          <Box />
                        )}

                        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                          <LinkButton
                            href={`${basePath}/${m.id}`}
                            size="small"
                            variant="text"
                            startIcon={
                              puedeEditar && !enCorteCerrado ? (
                                <EditRoundedIcon fontSize="small" />
                              ) : (
                                <VisibilityRoundedIcon fontSize="small" />
                              )
                            }
                          >
                            {puedeEditar && !enCorteCerrado ? "Editar" : "Ver"}
                          </LinkButton>
                          {puedeEditar && !enCorteCerrado && (
                            <MovimientoDeleteButton proyectoId={proyectoId} movimientoId={m.id} />
                          )}
                        </Stack>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>

          {/* Vista escritorio: tabla */}
          <TableContainer component={Paper} variant="outlined" sx={{ display: { xs: "none", md: "block" } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Detalle</TableCell>
                  <TableCell>Categoría</TableCell>
                  {participantes.length > 0 && <TableCell>Quién</TableCell>}
                  <TableCell align="center">Foto</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movimientos.map((m) => {
                  const isIngreso = m.tipo === "ingreso";
                  const corte = m.corteId ? corteById.get(m.corteId) : undefined;
                  const enCorteCerrado = Boolean(corte?.closedAt);
                  const titulo =
                    m.descripcion ||
                    (m.categoria ? m.categoria.nombre : isIngreso ? "Ingreso" : "Gasto");

                  return (
                    <TableRow key={m.id} hover>
                      <TableCell sx={{ whiteSpace: "nowrap", color: "text.secondary" }}>
                        {formatDateOnly(m.fecha)}
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.35}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                            <Typography
                              component="a"
                              href={`${basePath}/${m.id}`}
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: "text.primary",
                                textDecoration: "none",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {titulo}
                            </Typography>
                            {m.corteId &&
                              (proyecto.usaCortes ? (
                                <LinkChip
                                  href={`/proyectos/${proyectoId}/cortes/${m.corteId}`}
                                  size="small"
                                  icon={enCorteCerrado ? <LockRoundedIcon sx={{ fontSize: 13 }} /> : undefined}
                                  label={corteLabel(m.corteId)}
                                  sx={{ height: 22 }}
                                />
                              ) : (
                                <Chip
                                  size="small"
                                  icon={enCorteCerrado ? <LockRoundedIcon sx={{ fontSize: 13 }} /> : undefined}
                                  label={corteLabel(m.corteId)}
                                  sx={{ height: 22 }}
                                />
                              ))}
                          </Stack>
                          {m.comentario && (
                            <Typography variant="caption" color="text.secondary">
                              {m.comentario}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {m.categoria ? (
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <span>{m.categoria.emoji}</span>
                            <Box>
                              <Typography variant="body2">{m.categoria.nombre}</Typography>
                              {m.subcategoria && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.1 }}>
                                  {m.subcategoria.emoji ? `${m.subcategoria.emoji} ` : ""}
                                  {m.subcategoria.nombre}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Sin categoría
                          </Typography>
                        )}
                      </TableCell>
                      {participantes.length > 0 && (
                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            {m.participante ? (
                              <Typography variant="body2">
                                {m.participante.emoji} {m.participante.nombre}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                —
                              </Typography>
                            )}
                            {proyecto.dividirGastos && !isIngreso && m.divisiones.length > 0 && (
                              <Chip size="small" variant="outlined" label={`÷ ${m.divisiones.length}`} sx={{ height: 22 }} />
                            )}
                          </Stack>
                        </TableCell>
                      )}
                      <TableCell align="center">
                        {m.fotoUrl ? (
                          <Tooltip title="Ver comprobante">
                            <Box
                              component="a"
                              href={m.fotoUrl}
                              target="_blank"
                              rel="noreferrer"
                              sx={{ display: "inline-flex", alignItems: "center" }}
                            >
                              <Box
                                component="img"
                                src={m.fotoUrl}
                                alt="Comprobante"
                                sx={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: 1.5,
                                  objectFit: "cover",
                                  border: 1,
                                  borderColor: "divider",
                                }}
                              />
                            </Box>
                          </Tooltip>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <AmountText
                          cents={m.montoCents}
                          kind={isIngreso ? "income" : "expense"}
                          showSign
                          variant="body2"
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                        <Stack direction="row" spacing={0.25} sx={{ justifyContent: "flex-end", alignItems: "center" }}>
                          <Tooltip title={puedeEditar && !enCorteCerrado ? "Editar" : "Ver detalle"}>
                            <LinkIconButton
                              href={`${basePath}/${m.id}`}
                              size="small"
                              aria-label={puedeEditar && !enCorteCerrado ? "editar movimiento" : "ver movimiento"}
                            >
                              {puedeEditar && !enCorteCerrado ? (
                                <EditRoundedIcon fontSize="small" />
                              ) : (
                                <VisibilityRoundedIcon fontSize="small" />
                              )}
                            </LinkIconButton>
                          </Tooltip>
                          {puedeEditar && !enCorteCerrado && (
                            <MovimientoDeleteButton proyectoId={proyectoId} movimientoId={m.id} />
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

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
