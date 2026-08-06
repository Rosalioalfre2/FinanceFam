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
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import ConfirmForm from "@/src/components/ConfirmForm";
import { listCategoriasTacuba } from "@/src/lib/queries/tacuba";
import {
  createCategoriaTacubaAction,
  createSubcategoriaTacubaAction,
  deleteCategoriaTacubaAction,
  deleteSubcategoriaTacubaAction,
} from "@/src/lib/actions/tacuba";
import EmojiPickerField from "@/src/components/EmojiPickerField";

export default async function CategoriasTacubaPage() {
  const categorias = await listCategoriasTacuba();

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Categorias de Tacuba</Typography>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Nueva categoria
        </Typography>
        <form action={createCategoriaTacubaAction}>
          <Stack direction="row" spacing={1}>
            <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="🏷️" />
            <TextField label="Nombre" name="nombre" required fullWidth />
            <Button type="submit" variant="contained">
              Agregar
            </Button>
          </Stack>
        </form>
      </Paper>

      <Grid container spacing={2}>
        {categorias.map((c) => (
          <Grid size={{ xs: 12, md: 6 }} key={c.id}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h6">
                  {c.emoji} {c.nombre}
                </Typography>
                <ConfirmForm action={deleteCategoriaTacubaAction} confirmMessage="¿Eliminar esta categoria?">
                  <input type="hidden" name="id" value={c.id} />
                  <IconButton type="submit" size="small" aria-label="eliminar categoria">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </ConfirmForm>
              </Stack>

              <List dense>
                {c.subcategorias.map((s) => (
                  <ListItem
                    key={s.id}
                    secondaryAction={
                      <ConfirmForm action={deleteSubcategoriaTacubaAction} confirmMessage="¿Eliminar esta subcategoria?">
                        <input type="hidden" name="id" value={s.id} />
                        <IconButton type="submit" size="small" edge="end" aria-label="eliminar subcategoria">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ConfirmForm>
                    }
                  >
                    <ListItemText primary={`${s.emoji ?? "🏷️"} ${s.nombre}`} />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 1 }} />

              <form action={createSubcategoriaTacubaAction}>
                <input type="hidden" name="categoriaId" value={c.id} />
                <Stack direction="row" spacing={1}>
                  <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="🏷️" size="small" />
                  <TextField label="Subcategoria" name="nombre" size="small" required fullWidth />
                  <Button type="submit" size="small" variant="outlined">
                    +
                  </Button>
                </Stack>
              </form>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
