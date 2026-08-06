import { notFound } from "next/navigation";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { updateGastoTacubaAction } from "@/src/lib/actions/tacuba";
import { getGastoTacuba, listCategoriasTacuba } from "@/src/lib/queries/tacuba";
import { centsToInput } from "@/src/lib/money";
import CategoriaSubcategoriaFields from "@/src/components/CategoriaSubcategoriaFields";
import FotoField from "@/src/components/FotoField";

export default async function EditGastoTacubaPage(props: PageProps<"/tacuba/gastos/[id]">) {
  const { id } = await props.params;
  const [gasto, categorias] = await Promise.all([getGastoTacuba(Number(id)), listCategoriasTacuba()]);
  if (!gasto) notFound();

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Editar gasto</Typography>
        <form action={updateGastoTacubaAction}>
          <Stack spacing={2}>
            <input type="hidden" name="id" value={gasto.id} />
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              defaultValue={centsToInput(gasto.montoCents)}
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
            <CategoriaSubcategoriaFields
              categorias={categorias}
              defaultCategoriaId={gasto.categoriaId}
              defaultSubcategoriaId={gasto.subcategoriaId ?? ""}
            />
            <TextField
              label="Fecha"
              name="fecha"
              type="date"
              defaultValue={new Date(gasto.fecha).toISOString().slice(0, 10)}
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField label="Comentario (opcional)" name="comentario" defaultValue={gasto.comentario ?? ""} multiline minRows={2} fullWidth />
            <FotoField label="Cambiar foto (opcional)" />
            <Button type="submit" variant="contained" size="large" color="secondary">
              Guardar cambios
            </Button>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );
}
