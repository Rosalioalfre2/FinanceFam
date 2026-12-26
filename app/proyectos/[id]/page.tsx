import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ContentCutRoundedIcon from "@mui/icons-material/ContentCutRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { requireProyecto } from "@/src/lib/proyectos";
import { getResumen, listCategorias, listCortes, listParticipantes, listMontos, listMovimientos, sumar } from "@/src/lib/queries/proyectos";
import { formatCents } from "@/src/lib/money";
import { formatDateOnly } from "@/src/lib/date";
import StatCard from "@/src/components/StatCard";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";
import NuevoMovimientoButton from "@/src/components/NuevoMovimientoButton";

function budgetColor(pct: number): "primary" | "warning" | "error" {
  if (pct >= 100) return "error";
  if (pct >= 80) return "warning";
  return "primary";
}

export default async function ProyectoResumenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { proyecto, puedeEditar, puedeAprobar } = await requireProyecto(Number(id));
  const base = `/proyectos/${proyecto.id}`;

  const [resumen, ultimos, cortes, pendientes, categorias, participantes, porAprobar] = await Promise.all([
    getResumen(proyecto.id, proyecto.presupuestoCents),
    listMovimientos(proyecto.id, {}, 8),
    proyecto.usaCortes ? listCortes(proyecto.id) : Promise.resolve([]),
    proyecto.usaCortes ? listMontos(proyecto.id, { sinCorte: true }) : Promise.resolve([]),
    listCategorias(proyecto.id),
    listParticipantes(proyecto.id),
    puedeAprobar ? listMontos(proyecto.id, { estado: "por_aprobar" }) : Promise.resolve([]),
  ]);
  const formProps = { proyectoId: proyecto.id, dividirGastos: proyecto.dividirGastos, categorias, participantes };

  const corteAbierto = cortes.find((c) => !c.closedAt) ?? null;
  const ultimoCorte = cortes[0] ?? null;
  const totalesPendientes = sumar(pendientes);
  const categoriasConMovimiento = resumen.porCategoria.filter((c) => c.totalCents > 0 || c.presupuestoCents != null);

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 3,
              bgcolor: "action.hover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.6rem",
              flexShrink: 0,
            }}
          >
            {proyecto.emoji}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }} noWrap>
              {proyecto.nombre}
            </Typography>
            {proyecto.descripcion && (
              <Typography variant="body2" color="text.secondary">
                {proyecto.descripcion}
              </Typography>
            )}
          </Box>
        </Stack>

        {puedeEditar && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ flexShrink: 0 }}>
            <NuevoMovimientoButton {...formProps} tipo="ingreso" color="success" startIcon={<AddRoundedIcon />}>
              Registrar ingreso
            </NuevoMovimientoButton>
            <NuevoMovimientoButton {...formProps} tipo="gasto" color="error" startIcon={<RemoveRoundedIcon />}>
              Registrar gasto
            </NuevoMovimientoButton>
          </Stack>
        )}
      </Stack>

      {porAprobar.length > 0 && (
        <Alert
          severity="warning"
          action={
            <LinkButton href={`${base}/movimientos?estado=por_aprobar`} color="inherit" size="small">
              Revisar
            </LinkButton>
          }
        >
          {porAprobar.length === 1 ? "Hay 1 gasto por aprobar" : `Hay ${porAprobar.length} gastos por aprobar`}
        </Alert>
      )}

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
            subtitle={resumen.balanceCents >= 0 ? "Saldo a favor" : "Saldo en contra"}
            icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
          />
        </Grid>
      </Grid>

      {resumen.presupuestoCents != null && resumen.avancePct != null && (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack spacing={1.75}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}
            >
              <Box>
                <Typography variant="h6">Avance del presupuesto</Typography>
                <Typography variant="body2" color="text.secondary">
                  Gastado {formatCents(resumen.gastoCents)} de {formatCents(resumen.presupuestoCents)}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Chip
                  label={`${resumen.avancePct}% usado`}
                  color={budgetColor(resumen.avancePct)}
                  size="small"
                />
                {resumen.disponibleCents != null && (
                  <Typography variant="body2" color="text.secondary">
                    {resumen.disponibleCents >= 0 ? "Disponible: " : "Excedido: "}
                    <AmountText
                      cents={Math.abs(resumen.disponibleCents)}
                      kind={resumen.disponibleCents >= 0 ? "income" : "expense"}
                      variant="body2"
                    />
                  </Typography>
                )}
              </Stack>
            </Stack>

            <LinearProgress
              variant="determinate"
              value={Math.min(resumen.avancePct, 100)}
              color={budgetColor(resumen.avancePct)}
              sx={{ height: 10, borderRadius: 5, bgcolor: "action.hover" }}
            />

            {resumen.avancePct >= 100 && (
              <Alert severity="error">
                Ya superaste el presupuesto total de este proyecto por{" "}
                <strong>{formatCents(Math.abs(resumen.disponibleCents ?? 0))}</strong>.
              </Alert>
            )}
            {resumen.avancePct >= 80 && resumen.avancePct < 100 && (
              <Alert severity="warning">
                Atención: llevas el {resumen.avancePct}% del presupuesto usado. Te quedan{" "}
                <strong>{formatCents(resumen.disponibleCents ?? 0)}</strong>.
              </Alert>
            )}
          </Stack>
        </Paper>
      )}

      {proyecto.usaCortes && (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ alignItems: { xs: "stretch", md: "center" }, justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: "action.hover",
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <ContentCutRoundedIcon fontSize="small" />
              </Box>
              <Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {corteAbierto ? `Corte abierto: ${corteAbierto.nombre || "Sin nombre"}` : "Pendientes sin corte"}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${pendientes.length} ${pendientes.length === 1 ? "movimiento" : "movimientos"}`}
                    color={pendientes.length > 0 ? "warning" : "default"}
                    variant="outlined"
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {pendientes.length > 0 ? (
                    <>
                      Gastos pendientes:{" "}
                      <AmountText cents={totalesPendientes.gastoCents} kind="expense" variant="body2" />
                      {totalesPendientes.ingresoCents > 0 && (
                        <>
                          {" "}· Ingresos pendientes:{" "}
                          <AmountText cents={totalesPendientes.ingresoCents} kind="income" variant="body2" />
                        </>
                      )}
                    </>
                  ) : ultimoCorte ? (
                    `Todo al día. Último corte: ${ultimoCorte.nombre || formatDateOnly(ultimoCorte.endDate)}.`
                  ) : (
                    "Aún no hay cortes creados ni movimientos pendientes."
                  )}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: "wrap" }}>
              <LinkButton href={`${base}/cortes`} variant="outlined" size="small">
                Ver cortes
              </LinkButton>
              {puedeEditar && pendientes.length > 0 && (
                <LinkButton href={`${base}/cortes/new`} variant="contained" size="small">
                  Crear corte
                </LinkButton>
              )}
            </Stack>
          </Stack>
        </Paper>
      )}

      <Grid container spacing={2} sx={{ alignItems: "flex-start" }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Stack
              direction="row"
              sx={{
                px: 2.5,
                py: 2,
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="h6">Gasto por categoría</Typography>
              <LinkButton
                href={`${base}/categorias`}
                variant="text"
                size="small"
                endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
              >
                Categorías
              </LinkButton>
            </Stack>

            {categoriasConMovimiento.length === 0 ? (
              <EmptyState
                compact
                icon={<CategoryRoundedIcon fontSize="small" />}
                title="Sin gastos por categoría todavía"
                description="Cuando registres gastos verás aquí en qué se va el dinero."
              />
            ) : (
              <Stack divider={<Divider />} sx={{ p: 2.5 }} spacing={2}>
                {categoriasConMovimiento.map((cat) => {
                  const hasBudget = cat.presupuestoCents != null && cat.presupuestoCents > 0;
                  const pct = hasBudget
                    ? Math.round((cat.totalCents / cat.presupuestoCents!) * 100)
                    : resumen.gastoCents > 0
                      ? Math.round((cat.totalCents / resumen.gastoCents) * 100)
                      : 0;
                  const color = hasBudget ? budgetColor(pct) : "primary";

                  return (
                    <Box key={cat.categoriaId ?? "sin-cat"}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.75 }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
                          <Box component="span" sx={{ fontSize: "1.1rem", lineHeight: 1 }}>
                            {cat.emoji}
                          </Box>
                          <Typography variant="subtitle2" noWrap>
                            {cat.nombre}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", flexShrink: 0 }}>
                          <AmountText cents={cat.totalCents} kind="expense" variant="subtitle2" />
                          {hasBudget && (
                            <Typography variant="caption" color="text.secondary">
                              / {formatCents(cat.presupuestoCents!)}
                            </Typography>
                          )}
                        </Stack>
                      </Stack>

                      <LinearProgress
                        variant="determinate"
                        value={Math.min(pct, 100)}
                        color={color}
                        sx={{ height: 7, borderRadius: 4, bgcolor: "action.hover" }}
                      />

                      <Stack direction="row" sx={{ justifyContent: "space-between", mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {hasBudget ? `${pct}% del presupuesto` : `${pct}% del gasto total`}
                        </Typography>
                        {hasBudget && pct >= 80 && (
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 700, color: pct >= 100 ? "error.main" : "warning.main" }}
                          >
                            {pct >= 100 ? "Presupuesto excedido" : "Cerca del límite"}
                          </Typography>
                        )}
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Stack
              direction="row"
              sx={{
                px: 2.5,
                py: 2,
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="h6">Últimos movimientos</Typography>
              <LinkButton
                href={`${base}/movimientos`}
                variant="text"
                size="small"
                endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
              >
                Ver todos
              </LinkButton>
            </Stack>

            {ultimos.length === 0 ? (
              <EmptyState
                compact
                icon={<ReceiptLongRoundedIcon fontSize="small" />}
                title="Aún no hay movimientos"
                description="Registra tu primer ingreso o gasto para empezar a ver el resumen."
                action={
                  puedeEditar ? (
                    <NuevoMovimientoButton {...formProps} tipo="gasto" size="small">
                      Registrar movimiento
                    </NuevoMovimientoButton>
                  ) : undefined
                }
              />
            ) : (
              <List disablePadding>
                {ultimos.map((m, idx) => {
                  const isIngreso = m.tipo === "ingreso";
                  const titulo = m.descripcion || m.categoria?.nombre || (isIngreso ? "Ingreso" : "Gasto");
                  return (
                    <Box key={m.id}>
                      {idx > 0 && <Divider />}
                      <ListItem sx={{ px: 2.5, py: 1.5, gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2.5,
                            bgcolor: "action.hover",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.15rem",
                            flexShrink: 0,
                          }}
                        >
                          {m.categoria?.emoji ?? (isIngreso ? "💵" : "🧾")}
                        </Box>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" noWrap>
                              {titulo}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary" noWrap component="div">
                              {formatDateOnly(m.fecha)}
                              {m.categoria ? ` · ${m.categoria.nombre}` : ""}
                              {m.participante ? ` · ${m.participante.emoji} ${m.participante.nombre}` : ""}
                            </Typography>
                          }
                          sx={{ minWidth: 0 }}
                        />
                        <AmountText
                          cents={m.montoCents}
                          kind={isIngreso ? "income" : "expense"}
                          showSign
                          variant="subtitle2"
                          sx={{ fontWeight: 700, flexShrink: 0 }}
                        />
                      </ListItem>
                    </Box>
                  );
                })}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
