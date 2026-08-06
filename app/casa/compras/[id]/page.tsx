import { notFound } from "next/navigation";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { getCompra, listCategoriasCasa, listParticipantesCasa } from "@/src/lib/queries/casa";
import { updateCompraCasaAction } from "@/src/lib/actions/casa";
import { centsToInput } from "@/src/lib/money";
import CategoriaSubcategoriaFields from "@/src/components/CategoriaSubcategoriaFields";
import ParticipantesCheckboxes from "@/src/components/ParticipantesCheckboxes";
import FotoField from "@/src/components/FotoField";

export default async function EditCompraCasaPage(props: PageProps<"/casa/compras/[id]">) {
  const { id } = await props.params;
  const [compra, categorias, participantes] = await Promise.all([
    getCompra(Number(id)),
    listCategoriasCasa(),
    listParticipantesCasa(),
  ]);
  if (!compra) notFound();

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 480 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Editar compra</Typography>
        <form action={updateCompraCasaAction}>
          <Stack spacing={2}>
            <input type="hidden" name="id" value={compra.id} />
            <TextField label="Que compraste" name="descripcion" defaultValue={compra.descripcion} required fullWidth />
            <TextField
              label="Monto (USD)"
              name="monto"
              type="number"
              defaultValue={centsToInput(compra.montoCents)}
              slotProps={{ htmlInput: { step: "0.01", min: 0 } }}
              required
              fullWidth
            />
            <TextField select label="Quien compro" name="compradorId" required fullWidth defaultValue={compra.compradorId}>
              {participantes.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.emoji} {p.nombre}
                </MenuItem>
              ))}
            </TextField>
            <CategoriaSubcategoriaFields
              categorias={categorias}
              defaultCategoriaId={compra.categoriaId}
              defaultSubcategoriaId={compra.subcategoriaId ?? ""}
            />
            <TextField
              label="Fecha"
              name="fecha"
              type="date"
              defaultValue={new Date(compra.fecha).toISOString().slice(0, 10)}
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <ParticipantesCheckboxes
              participantes={participantes}
              defaultSelectedIds={compra.participantes.map((p) => p.participanteId)}
            />
            <TextField label="Comentario (opcional)" name="comentario" defaultValue={compra.comentario ?? ""} multiline minRows={2} fullWidth />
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
