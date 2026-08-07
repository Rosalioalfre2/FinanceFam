import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import {
  getBalanceCents,
  sumIngresosCents,
  sumGastosCents,
  gastoPorCategoria,
  dailyTotals,
} from "@/src/lib/queries/tacuba";
import { dateKey } from "@/src/lib/period";
import { formatCents } from "@/src/lib/money";
import CategoriaBarChart from "@/src/components/charts/CategoriaBarChart";
import CalendarHeatmap from "@/src/components/charts/CalendarHeatmap";
import CopyPublicLinkButton from "@/src/components/CopyPublicLinkButton";

export default async function ReportesTacubaPage(props: PageProps<"/tacuba/reportes">) {
  const searchParams = await props.searchParams;
  const fromParam = typeof searchParams?.from === "string" ? searchParams.from : undefined;
  const toParam = typeof searchParams?.to === "string" ? searchParams.to : undefined;
  const to = toParam ? new Date(toParam) : new Date();
  const from = fromParam ? new Date(fromParam) : new Date(to.getFullYear(), to.getMonth(), 1);
  const range = { from, to };

  const [balance, ingresoTotal, gastoTotal, porCategoria, diario] = await Promise.all([
    getBalanceCents(),
    sumIngresosCents(range),
    sumGastosCents(range),
    gastoPorCategoria(range),
    dailyTotals(range),
  ]);

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}>
        <Typography variant="h5">Reportes de Tacuba</Typography>
        <CopyPublicLinkButton path={`/publico/tacuba?from=${dateKey(range.from)}&to=${dateKey(range.to)}`} />
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <form>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Desde"
              name="from"
              type="date"
              defaultValue={fromParam ?? dateKey(range.from)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Hasta"
              name="to"
              type="date"
              defaultValue={toParam ?? dateKey(range.to)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button type="submit" variant="contained">
              Ver
            </Button>
          </Stack>
        </form>
      </Paper>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Cuanto dinero queda (total)
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(balance)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Ingreso en el periodo
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(ingresoTotal)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Gasto en el periodo
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(gastoTotal)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Gasto por categoria
        </Typography>
        <CategoriaBarChart items={porCategoria.map((c) => ({ key: c.categoriaId, ...c }))} />
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={3}>
          <CalendarHeatmap
            title="Ingresos por dia"
            hue="blue"
            from={range.from}
            to={range.to}
            data={diario.map((d) => ({ date: d.date, value: d.ingresoCents }))}
          />
          <CalendarHeatmap
            title="Gastos por dia"
            hue="orange"
            from={range.from}
            to={range.to}
            data={diario.map((d) => ({ date: d.date, value: d.gastoCents }))}
          />
        </Stack>
      </Paper>
    </Stack>
  );
}
