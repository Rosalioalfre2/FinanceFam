import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import { getBalanceCents, listIngresos, listGastosTacuba } from "@/src/lib/queries/tacuba";
import { TacubaAportesYCategorias, TacubaDetalleTablas } from "@/src/components/TacubaReporte";
import { formatCents } from "@/src/lib/money";
import { rateLimit, getClientIpFromHeaders } from "@/src/lib/rateLimit";

const LIMIT = 60;
const WINDOW_MS = 60_000;

export default async function PublicoTacubaPage(props: PageProps<"/publico/tacuba">) {
  const searchParams = await props.searchParams;

  const ip = await getClientIpFromHeaders();
  const { ok } = rateLimit(`publico-tacuba-page:${ip}`, LIMIT, WINDOW_MS);

  const to = typeof searchParams?.to === "string" ? new Date(searchParams.to) : new Date();
  const from =
    typeof searchParams?.from === "string"
      ? new Date(searchParams.from)
      : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);

  const fromStr = from.toISOString().slice(0, 10);
  const toStr = to.toISOString().slice(0, 10);

  return (
    <Box sx={{ minHeight: "100dvh", py: 4 }}>
      <Container maxWidth={false} sx={{ width: "90%" }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Cuido de papa (Tacuba)
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Consulta publica por rango de fecha. Sin necesidad de cuenta.
            </Typography>
          </Box>

          <Paper variant="outlined" sx={{ p: 2 }}>
            <form>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
                <TextField
                  label="Desde"
                  name="from"
                  type="date"
                  defaultValue={fromStr}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="Hasta"
                  name="to"
                  type="date"
                  defaultValue={toStr}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <Button type="submit" variant="contained">
                  Consultar
                </Button>
              </Stack>
            </form>
          </Paper>

          {!ok ? (
            <Alert severity="warning">Demasiadas consultas. Intenta de nuevo en un minuto.</Alert>
          ) : (
            <RangoReport from={from} to={to} />
          )}
        </Stack>
      </Container>
    </Box>
  );
}

async function RangoReport({ from, to }: { from: Date; to: Date }) {
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return <Alert severity="error">Rango de fechas invalido.</Alert>;
  }

  const range = { from, to };
  const [balanceCents, ingresos, gastos] = await Promise.all([
    getBalanceCents(),
    listIngresos(range, 500),
    listGastosTacuba(range, 500),
  ]);

  const ingresoTotalCents = ingresos.reduce((s, i) => s + i.montoCents, 0);
  const gastoTotalCents = gastos.reduce((s, g) => s + g.montoCents, 0);

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Saldo actual (total)
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(balanceCents)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Ingresos en el periodo
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(ingresoTotalCents)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Gastos en el periodo
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(gastoTotalCents)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TacubaAportesYCategorias ingresos={ingresos} gastos={gastos} scope="periodo" />

      <TacubaDetalleTablas ingresos={ingresos} gastos={gastos} scope="periodo" />
    </Stack>
  );
}
