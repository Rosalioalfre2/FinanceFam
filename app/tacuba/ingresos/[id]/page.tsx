import { notFound } from "next/navigation";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { updateIngresoAction } from "@/src/lib/actions/tacuba";
import { getIngreso, listPersonas } from "@/src/lib/queries/tacuba";
import FotoField from "@/src/components/FotoField";
import { centsToInput } from "@/src/lib/money";

export default async function EditIngresoPage(props: PageProps<"/tacuba/ingresos/[id]">) {
  const { id } = await props.params;
  const [ingreso, personas] = await Promise.all([getIngreso(Number(id)), listPersonas()]);
  if (!ingreso) notFound();

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Editar ingreso</Typography>
        <form action={updateIngresoAction}>
          <Stack spacing={2}>
            <input type="hidden" name="id" value={ingreso.id} />
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              defaultValue={centsToInput(ingreso.montoCents)}
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
            <TextField select label="Persona (quien deposito)" name="personaId" required fullWidth defaultValue={ingreso.personaId}>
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
              defaultValue={new Date(ingreso.fecha).toISOString().slice(0, 10)}
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField label="Comentario (opcional)" name="comentario" defaultValue={ingreso.comentario ?? ""} multiline minRows={2} fullWidth />
            <FotoField label="Cambiar foto (opcional)" />
            <Button type="submit" variant="contained" size="large">
              Guardar cambios
            </Button>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );
}
