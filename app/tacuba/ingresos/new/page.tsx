import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Alert from "@mui/material/Alert";
import Link from "next/link";
import { createIngresoAction } from "@/src/lib/actions/tacuba";
import { listPersonas } from "@/src/lib/queries/tacuba";
import FotoField from "@/src/components/FotoField";

export default async function NewIngresoPage() {
  const personas = await listPersonas();
  const today = new Date().toISOString().slice(0, 10);

  if (personas.length === 0) {
    return (
      <Alert severity="info">
        Primero crea a las personas en <Link href="/tacuba/personas">Personas</Link>.
      </Alert>
    );
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Nuevo ingreso</Typography>
        <form action={createIngresoAction}>
          <Stack spacing={2}>
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
            <TextField select label="Persona (quien deposito)" name="personaId" required fullWidth defaultValue="">
              {personas.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.emoji} {p.nombre}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Fecha"
              name="fecha"
              type="date"
              defaultValue={today}
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField label="Comentario (opcional)" name="comentario" multiline minRows={2} fullWidth />
            <FotoField />
            <Button type="submit" variant="contained" size="large">
              Guardar
            </Button>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );
}
