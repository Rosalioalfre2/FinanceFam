import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Link from "next/link";
import { createGastoTacubaAction } from "@/src/lib/actions/tacuba";
import { listCategoriasTacuba } from "@/src/lib/queries/tacuba";
import CategoriaSubcategoriaFields from "@/src/components/CategoriaSubcategoriaFields";
import FotoField from "@/src/components/FotoField";

export default async function NewGastoTacubaPage() {
  const categorias = await listCategoriasTacuba();
  const today = new Date().toISOString().slice(0, 10);

  if (categorias.length === 0) {
    return (
      <Alert severity="info">
        Primero crea una categoria en <Link href="/tacuba/categorias">Categorias</Link>.
      </Alert>
    );
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Nuevo gasto</Typography>
        <form action={createGastoTacubaAction}>
          <Stack spacing={2}>
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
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
            <TextField label="Comentario (opcional)" name="comentario" multiline minRows={2} fullWidth />
            <FotoField />
            <Button type="submit" variant="contained" size="large" color="secondary">
              Guardar
            </Button>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );
}
