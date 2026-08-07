import { formatDateOnly } from "@/src/lib/date";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import { getCorteTacuba, getIngresosDeCorte, getGastosDeCorte } from "@/src/lib/queries/tacuba";
import { TacubaAportesYCategorias, TacubaDetalleTablas } from "@/src/components/TacubaReporte";
import { formatCents } from "@/src/lib/money";
import { rateLimit, getClientIpFromHeaders } from "@/src/lib/rateLimit";

const LIMIT = 60;
const WINDOW_MS = 60_000;

export default async function PublicoCorteTacubaDetallePage(props: PageProps<"/publico/tacuba/cortes/[id]">) {
  const { id } = await props.params;
  const corteId = Number(id);

  const ip = await getClientIpFromHeaders();
  const { ok } = rateLimit(`publico-corte-tacuba-page:${ip}`, LIMIT, WINDOW_MS);

  return (
    <Box sx={{ minHeight: "100dvh", py: 4 }}>
      <Container maxWidth={false} sx={{ width: "90%" }}>
        {!ok ? (
          <Alert severity="warning">Demasiadas consultas. Intenta de nuevo en un minuto.</Alert>
        ) : (
          <CorteReport corteId={corteId} />
        )}
      </Container>
    </Box>
  );
}

async function CorteReport({ corteId }: { corteId: number }) {
  if (Number.isNaN(corteId)) notFound();

  const corte = await getCorteTacuba(corteId);
  if (!corte) notFound();

  const [ingresos, gastos] = await Promise.all([getIngresosDeCorte(corteId), getGastosDeCorte(corteId)]);

  const ingresoTotalCents = ingresos.reduce((s, i) => s + i.montoCents, 0);
  const gastoTotalCents = gastos.reduce((s, g) => s + g.montoCents, 0);
  const balanceCents = ingresoTotalCents - gastoTotalCents;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Corte {formatDateOnly(corte.startDate)} — {formatDateOnly(corte.endDate)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Consulta publica del corte. Sin necesidad de cuenta.
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Ingresos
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
                Gastos
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(gastoTotalCents)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Balance
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(balanceCents)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TacubaAportesYCategorias ingresos={ingresos} gastos={gastos} scope="corte" />

      <TacubaDetalleTablas ingresos={ingresos} gastos={gastos} scope="corte" />
    </Stack>
  );
}
