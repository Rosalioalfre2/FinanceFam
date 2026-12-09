import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import { requireProyecto } from "@/src/lib/proyectos";
import { listCortes, listMovimientos, sumar } from "@/src/lib/queries/proyectos";
import { formatDateOnly } from "@/src/lib/date";
import AmountText from "@/src/components/AmountText";
import CorteDesactivado from "@/src/components/CorteDesactivado";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";

export default async function CortesProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proyectoId = Number(id);
  const { proyecto, puedeEditar, esDueno } = await requireProyecto(proyectoId);

  if (!proyecto.usaCortes) {
    return <CorteDesactivado proyectoId={proyecto.id} esDueno={esDueno} />;
  }

  const [cortes, movimientos] = await Promise.all([
    listCortes(proyectoId),
    listMovimientos(proyectoId, {}, 100000),
  ]);

  const porCorte = new Map<number, { tipo: string; montoCents: number }[]>();
  const sinCorte: { tipo: string; montoCents: number }[] = [];

  for (const m of movimientos) {
    if (m.corteId == null) {
      sinCorte.push(m);
    } else {
      const list = porCorte.get(m.corteId) ?? [];
      list.push(m);
      porCorte.set(m.corteId, list);
    }
  }

  const totalesSinCorte = sumar(sinCorte);

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}
      >
        <Box>
          <Typography variant="h5">Cortes</Typography>
          <Typography variant="body2" color="text.secondary">
            Cierres por periodo de {proyecto.emoji} {proyecto.nombre}
          </Typography>
        </Box>
        {puedeEditar && (
          <LinkButton
            href={`/proyectos/${proyectoId}/cortes/new`}
            variant="contained"
            startIcon={<AddRoundedIcon />}
          >
            Nuevo corte
          </LinkButton>
        )}
      </Stack>

      {sinCorte.length > 0 && (
        <Alert
          severity="info"
          action={
            puedeEditar ? (
              <LinkButton href={`/proyectos/${proyectoId}/cortes/new`} size="small" color="inherit">
                Hacer corte
              </LinkButton>
            ) : undefined
          }
        >
          Hay <strong>{sinCorte.length}</strong>{" "}
          {sinCorte.length === 1 ? "movimiento pendiente" : "movimientos pendientes"} sin corte (ingresos{" "}
          <AmountText cents={totalesSinCorte.ingresoCents} kind="income" variant="body2" />, gastos{" "}
          <AmountText cents={totalesSinCorte.gastoCents} kind="expense" variant="body2" />).
        </Alert>
      )}

      {cortes.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<EventRepeatRoundedIcon />}
              title="Todavía no hay cortes"
              description="Crea tu primer corte para agrupar los movimientos de un rango de fechas y llevar un historial ordenado."
              action={
                puedeEditar ? (
                  <LinkButton
                    href={`/proyectos/${proyectoId}/cortes/new`}
                    variant="contained"
                    startIcon={<AddRoundedIcon />}
                  >
                    Crear primer corte
                  </LinkButton>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {cortes.map((corte) => {
            const movs = porCorte.get(corte.id) ?? [];
            const totales = sumar(movs);
            const rangoTexto = `${formatDateOnly(corte.startDate)} — ${formatDateOnly(corte.endDate)}`;

            return (
              <Grid key={corte.id} size={{ xs: 12, md: 6 }}>
                <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                  <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h6" sx={{ lineHeight: 1.25 }}>
                          {corte.nombre || rangoTexto}
                        </Typography>
                        {corte.nombre && (
                          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.5, color: "text.secondary" }}>
                            <CalendarMonthRoundedIcon sx={{ fontSize: 15 }} />
                            <Typography variant="caption" color="text.secondary">
                              {rangoTexto}
                            </Typography>
                          </Stack>
                        )}
                      </Box>
                      <Chip
                        size="small"
                        label={corte.closedAt ? "Cerrado" : "Abierto"}
                        color={corte.closedAt ? "default" : "primary"}
                        variant="outlined"
                      />
                    </Stack>

                    <Divider />

                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="caption" color="text.secondary" component="div">
                          Ingresos
                        </Typography>
                        <AmountText cents={totales.ingresoCents} kind="income" variant="subtitle1" />
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="caption" color="text.secondary" component="div">
                          Gastos
                        </Typography>
                        <AmountText cents={totales.gastoCents} kind="expense" variant="subtitle1" />
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="caption" color="text.secondary" component="div">
                          Balance
                        </Typography>
                        <AmountText cents={totales.balanceCents} kind="balance" showSign variant="subtitle1" />
                      </Grid>
                    </Grid>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ mt: "auto", pt: 0.5, justifyContent: "space-between", alignItems: "center" }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {movs.length} {movs.length === 1 ? "movimiento" : "movimientos"} · por {corte.createdBy.name}
                      </Typography>
                      <LinkButton
                        href={`/proyectos/${proyectoId}/cortes/${corte.id}`}
                        size="small"
                        variant="contained"
                      >
                        Ver detalle
                      </LinkButton>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Stack>
  );
}
