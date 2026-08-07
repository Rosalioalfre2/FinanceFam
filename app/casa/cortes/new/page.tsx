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
import { previewComprasEnRango } from "@/src/lib/queries/casa";
import { createCorteAction } from "@/src/lib/actions/casa";
import { formatCents } from "@/src/lib/money";

export default async function NewCortePage(props: PageProps<"/casa/cortes/new">) {
  const searchParams = await props.searchParams;
  const startDate = typeof searchParams?.startDate === "string" ? searchParams.startDate : "";
  const endDate = typeof searchParams?.endDate === "string" ? searchParams.endDate : "";

  const from = startDate ? new Date(startDate) : null;
  const to = endDate ? new Date(endDate) : null;
  const rangeValid = from && to && !Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && from <= to;

  const preview = rangeValid ? await previewComprasEnRango(from!, to!) : [];
  const totalCents = preview.reduce((s, c) => s + c.montoCents, 0);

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
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Compras pendientes en el periodo ({preview.length}) — total {formatCents(totalCents)}
          </Typography>
          <List dense>
            {preview.map((c) => (
              <ListItem key={c.id} disableGutters>
                <ListItemText
                  primary={`${c.categoria.emoji} ${c.descripcion} — ${formatCents(c.montoCents)}`}
                  secondary={`${c.comprador.emoji} ${c.comprador.nombre} · ${formatDateOnly(c.fecha)} · entre ${c.participantes.map((p) => p.participante.nombre).join(", ")}`}
                />
              </ListItem>
            ))}
            {preview.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No hay compras pendientes en este rango.
              </Typography>
            )}
          </List>

          {preview.length > 0 && (
            <form action={createCorteAction}>
              <input type="hidden" name="startDate" value={startDate} />
              <input type="hidden" name="endDate" value={endDate} />
              <Button type="submit" variant="contained" sx={{ mt: 2 }}>
                Confirmar y cerrar corte
              </Button>
            </form>
          )}
        </Paper>
      )}
    </Stack>
  );
}
