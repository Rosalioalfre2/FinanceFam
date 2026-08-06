import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import { listParticipantesCasa } from "@/src/lib/queries/casa";
import { createParticipanteCasaAction, deleteParticipanteCasaAction } from "@/src/lib/actions/casa";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import ConfirmForm from "@/src/components/ConfirmForm";

export default async function ParticipantesCasaPage() {
  const participantes = await listParticipantesCasa();

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Participantes de Casa</Typography>
      <Typography variant="body2" color="text.secondary">
        Quienes compran y entre quienes se dividen los gastos de la casa. No necesitan cuenta en la app.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 420 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Nueva persona
        </Typography>
        <form action={createParticipanteCasaAction}>
          <Stack direction="row" spacing={1}>
            <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="👤" />
            <TextField label="Nombre" name="nombre" required fullWidth />
            <Button type="submit" variant="contained">
              Agregar
            </Button>
          </Stack>
        </form>
      </Paper>

      <Paper variant="outlined" sx={{ maxWidth: 420 }}>
        <List dense>
          {participantes.map((p) => (
            <ListItem
              key={p.id}
              secondaryAction={
                <ConfirmForm action={deleteParticipanteCasaAction} confirmMessage="¿Eliminar este participante?">
                  <input type="hidden" name="id" value={p.id} />
                  <IconButton type="submit" size="small" edge="end" aria-label="eliminar participante">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </ConfirmForm>
              }
            >
              <ListItemText primary={`${p.emoji} ${p.nombre}`} />
            </ListItem>
          ))}
          {participantes.length === 0 && (
            <ListItem>
              <ListItemText primary="Sin participantes todavia." />
            </ListItem>
          )}
        </List>
      </Paper>
    </Stack>
  );
}
