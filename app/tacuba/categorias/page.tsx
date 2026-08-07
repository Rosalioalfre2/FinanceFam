import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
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
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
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
          <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={c.id}>
            <Paper variant="outlined" sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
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

              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1, my: 1.5 }}>
                {c.subcategorias.map((s) => (
                  <Paper
                    key={s.id}
                    variant="outlined"
                    sx={{ display: "flex", alignItems: "center", gap: 0.25, pl: 1.5, pr: 0.5, py: 0.25, borderRadius: 999 }}
                  >
                    <Typography variant="body2">
                      {s.emoji ?? "🏷️"} {s.nombre}
                    </Typography>
                    <ConfirmForm action={deleteSubcategoriaTacubaAction} confirmMessage="¿Eliminar esta subcategoria?" style={{ display: "inline-flex" }}>
                      <input type="hidden" name="id" value={s.id} />
                      <IconButton type="submit" size="small" aria-label="eliminar subcategoria">
                        <DeleteIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </ConfirmForm>
                  </Paper>
                ))}
                {c.subcategorias.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Sin subcategorias.
                  </Typography>
                )}
              </Stack>

              <Divider sx={{ mb: 1.5 }} />

              <form action={createSubcategoriaTacubaAction} style={{ marginTop: "auto" }}>
                <input type="hidden" name="categoriaId" value={c.id} />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="🏷️" size="small" />
                  <TextField label="Subcategoria" name="nombre" size="small" required fullWidth />
                  <Button type="submit" size="small" variant="contained">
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
