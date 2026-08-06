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
import { listPersonas } from "@/src/lib/queries/tacuba";
import { createPersonaAction, deletePersonaAction } from "@/src/lib/actions/tacuba";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import ConfirmForm from "@/src/components/ConfirmForm";

export default async function PersonasTacubaPage() {
  const personas = await listPersonas();

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Personas que depositan</Typography>
      <Typography variant="body2" color="text.secondary">
        Quienes le depositan a la cuenta de Tacuba (tias, etc). Se eligen de esta lista al registrar un ingreso.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 420 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Nueva persona
        </Typography>
        <form action={createPersonaAction}>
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
          {personas.map((p) => (
            <ListItem
              key={p.id}
              secondaryAction={
                <ConfirmForm action={deletePersonaAction} confirmMessage="¿Eliminar esta persona?">
                  <input type="hidden" name="id" value={p.id} />
                  <IconButton type="submit" size="small" edge="end" aria-label="eliminar persona">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </ConfirmForm>
              }
            >
              <ListItemText primary={`${p.emoji} ${p.nombre}`} />
            </ListItem>
          ))}
          {personas.length === 0 && (
            <ListItem>
              <ListItemText primary="Sin personas todavia." />
            </ListItem>
          )}
        </List>
      </Paper>
    </Stack>
  );
}
