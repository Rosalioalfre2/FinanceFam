import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Alert from "@mui/material/Alert";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { previewCorteEnRango } from "@/src/lib/queries/tacuba";
import { createCorteTacubaAction } from "@/src/lib/actions/tacuba";
import { formatCents } from "@/src/lib/money";

export default async function NewCorteTacubaPage(props: PageProps<"/tacuba/cortes/new">) {
  const searchParams = await props.searchParams;
  const startDate = typeof searchParams?.startDate === "string" ? searchParams.startDate : "";
  const endDate = typeof searchParams?.endDate === "string" ? searchParams.endDate : "";

  const from = startDate ? new Date(startDate) : null;
  const to = endDate ? new Date(endDate) : null;
  const rangeValid = from && to && !Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && from <= to;

  const preview = rangeValid ? await previewCorteEnRango(from!, to!) : { ingresos: [], gastos: [] };
  const ingresoTotalCents = preview.ingresos.reduce((s, i) => s + i.montoCents, 0);
  const gastoTotalCents = preview.gastos.reduce((s, g) => s + g.montoCents, 0);
  const totalItems = preview.ingresos.length + preview.gastos.length;

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Nuevo corte</Typography>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <form>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Desde"
              name="startDate"
              type="date"
              defaultValue={startDate}
              required
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Hasta"
              name="endDate"
              type="date"
              defaultValue={endDate}
              required
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button type="submit" variant="contained">
              Previsualizar
            </Button>
          </Stack>
        </form>
      </Paper>

      {startDate && endDate && !rangeValid && <Alert severity="error">Rango de fechas invalido.</Alert>}

      {rangeValid && (
        <>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Ingresos pendientes en el periodo ({preview.ingresos.length}) — total {formatCents(ingresoTotalCents)}
            </Typography>
            <List dense>
              {preview.ingresos.map((i) => (
                <ListItem key={i.id} disableGutters>
                  <ListItemText
                    primary={`${i.persona.emoji} ${i.persona.nombre} — ${formatCents(i.montoCents)}`}
                    secondary={formatDateOnly(i.fecha)}
                  />
                </ListItem>
              ))}
              {preview.ingresos.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No hay ingresos pendientes en este rango.
                </Typography>
              )}
            </List>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Gastos pendientes en el periodo ({preview.gastos.length}) — total {formatCents(gastoTotalCents)}
            </Typography>
            <List dense>
              {preview.gastos.map((g) => (
                <ListItem key={g.id} disableGutters>
                  <ListItemText
                    primary={`${g.categoria.emoji} ${g.categoria.nombre} — ${formatCents(g.montoCents)}`}
                    secondary={formatDateOnly(g.fecha)}
                  />
                </ListItem>
              ))}
              {preview.gastos.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No hay gastos pendientes en este rango.
                </Typography>
              )}
            </List>
          </Paper>

          {totalItems > 0 && (
            <form action={createCorteTacubaAction}>
              <input type="hidden" name="startDate" value={startDate} />
              <input type="hidden" name="endDate" value={endDate} />
              <Button type="submit" variant="contained">
                Confirmar y cerrar corte
              </Button>
            </form>
          )}
        </>
      )}
    </Stack>
  );
}
