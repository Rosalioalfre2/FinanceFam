import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Link from "next/link";
import { listCategoriasCasa, listParticipantesCasa } from "@/src/lib/queries/casa";
import { createCompraCasaAction } from "@/src/lib/actions/casa";
import CategoriaSubcategoriaFields from "@/src/components/CategoriaSubcategoriaFields";
import ParticipantesCheckboxes from "@/src/components/ParticipantesCheckboxes";
import FotoField from "@/src/components/FotoField";

export default async function NewCompraCasaPage() {
  const [categorias, participantes] = await Promise.all([listCategoriasCasa(), listParticipantesCasa()]);
  const today = new Date().toISOString().slice(0, 10);

  if (categorias.length === 0) {
    return (
      <Alert severity="info">
        Primero crea una categoria en <Link href="/casa/categorias">Categorias</Link>.
      </Alert>
    );
  }

  if (participantes.length === 0) {
    return (
      <Alert severity="info">
        Primero crea a las personas en <Link href="/casa/participantes">Participantes</Link>.
      </Alert>
    );
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Nueva compra</Typography>
        <form action={createCompraCasaAction}>
          <Stack spacing={2}>
            <TextField label="Que compraste" name="descripcion" required fullWidth />
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
            <TextField select label="Quien compro" name="compradorId" required fullWidth defaultValue="">
              {participantes.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.emoji} {p.nombre}
                </MenuItem>
              ))}
            </TextField>
            <CategoriaSubcategoriaFields categorias={categorias} />
            <TextField
              label="Fecha"
              name="fecha"
              type="date"
              defaultValue={today}
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <ParticipantesCheckboxes participantes={participantes} />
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
