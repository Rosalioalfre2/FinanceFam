import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import LinkChip from "@/src/components/LinkChip";
import {
  sumComprasCents,
  gastoPorCategoriaCasa,
  dailyTotalsCasa,
  gastoPorCategoriaCasaCorte,
  dailyTotalsCasaCorte,
  getComprasDeCorte,
  sumComprasPendientesCents,
  listCortes,
  getCorte,
} from "@/src/lib/queries/casa";
import { formatCents } from "@/src/lib/money";
import CategoriaBarChart from "@/src/components/charts/CategoriaBarChart";
import CalendarHeatmap from "@/src/components/charts/CalendarHeatmap";

type Mode = "corte" | "rango";

export default async function ReportesCasaPage(props: PageProps<"/casa/reportes">) {
  const searchParams = await props.searchParams;
  const mode: Mode = searchParams?.mode === "corte" ? "corte" : "rango";

  const [pendienteTotal, cortes] = await Promise.all([sumComprasPendientesCents(), listCortes()]);

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Reportes de Casa</Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                Pendiente de corte (total)
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {formatCents(pendienteTotal)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Stack direction="row" spacing={1}>
        <LinkChip href="/casa/reportes?mode=rango" label="Por rango de fecha" color={mode === "rango" ? "primary" : "default"} />
        <LinkChip href="/casa/reportes?mode=corte" label="Por corte" color={mode === "corte" ? "primary" : "default"} />
      </Stack>

      {mode === "rango" ? (
        <ReporteRango searchParams={searchParams} />
      ) : (
        <ReportePorCorte cortes={cortes} corteIdRaw={searchParams?.corteId} />
      )}
    </Stack>
  );
}

async function ReporteRango({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const to = typeof searchParams?.to === "string" ? new Date(searchParams.to) : new Date();
  const from =
    typeof searchParams?.from === "string"
      ? new Date(searchParams.from)
      : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);

  const range = { from, to };
  const [gastoTotal, porCategoria, diario] = await Promise.all([
    sumComprasCents(range),
    gastoPorCategoriaCasa(range),
    dailyTotalsCasa(range),
  ]);

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <form>
          <input type="hidden" name="mode" value="rango" />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Desde"
              name="from"
              type="date"
              defaultValue={from.toISOString().slice(0, 10)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Hasta"
              name="to"
              type="date"
              defaultValue={to.toISOString().slice(0, 10)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button type="submit" variant="contained">
              Ver
            </Button>
          </Stack>
        </form>
      </Paper>

      <ReporteResultado totalCents={gastoTotal} porCategoria={porCategoria} diario={diario} from={from} to={to} />
    </Stack>
  );
}

async function ReportePorCorte({
  cortes,
  corteIdRaw,
}: {
  cortes: Awaited<ReturnType<typeof listCortes>>;
  corteIdRaw: string | string[] | undefined;
}) {
  const corteId = typeof corteIdRaw === "string" ? Number(corteIdRaw) : cortes[0]?.id;

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <form>
          <input type="hidden" name="mode" value="corte" />
          <Stack direction="row" spacing={2}>
            <TextField select label="Corte" name="corteId" defaultValue={corteId ?? ""} fullWidth>
              {cortes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {formatDateOnly(c.startDate)} — {formatDateOnly(c.endDate)}
                </MenuItem>
              ))}
            </TextField>
            <Button type="submit" variant="contained">
              Ver
            </Button>
          </Stack>
        </form>
      </Paper>

      {!corteId ? (
        <Alert severity="info">Todavia no hay cortes creados.</Alert>
      ) : (
        <ReporteCorteResultado corteId={corteId} />
      )}
    </Stack>
  );
}

async function ReporteCorteResultado({ corteId }: { corteId: number }) {
  const corte = await getCorte(corteId);
  if (!corte) return <Alert severity="error">Ese corte ya no existe.</Alert>;

  const [compras, porCategoria, diario] = await Promise.all([
    getComprasDeCorte(corteId),
    gastoPorCategoriaCasaCorte(corteId),
    dailyTotalsCasaCorte(corteId),
  ]);
  const totalCents = compras.reduce((s, c) => s + c.montoCents, 0);

  return (
    <ReporteResultado
      totalCents={totalCents}
      porCategoria={porCategoria}
      diario={diario}
      from={new Date(corte.startDate)}
      to={new Date(corte.endDate)}
      corteId={corteId}
    />
  );
}

function ReporteResultado({
  totalCents,
  porCategoria,
  diario,
  from,
  to,
  corteId,
}: {
  totalCents: number;
  porCategoria: { categoriaId: number; nombre: string; emoji: string; totalCents: number }[];
  diario: { date: string; montoCents: number }[];
  from: Date;
  to: Date;
  corteId?: number;
}) {
  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            {corteId ? "Total del corte" : "Gasto en el rango"}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {formatCents(totalCents)}
          </Typography>
          {corteId && (
            <Typography variant="body2" color="text.secondary">
              <a href={`/casa/cortes/${corteId}`}>ver liquidacion completa</a>
            </Typography>
          )}
        </CardContent>
      </Card>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Gasto por categoria
        </Typography>
        <CategoriaBarChart items={porCategoria.map((c) => ({ key: c.categoriaId, ...c }))} />
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <CalendarHeatmap
          title="Gastos por dia"
          hue="orange"
          from={from}
          to={to}
          data={diario.map((d) => ({ date: d.date, value: d.montoCents }))}
        />
      </Paper>
    </Stack>
  );
}
