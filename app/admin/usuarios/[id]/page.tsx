import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";
import { getUser } from "@/src/lib/queries/users";
import { updateUserAction, changePasswordAction } from "@/src/lib/actions/users";
import LinkButton from "@/src/components/LinkButton";
import AccionForm from "@/src/components/AccionForm";

export default async function EditUsuarioPage(props: PageProps<"/admin/usuarios/[id]">) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const user = await getUser(Number(id));
  if (!user) notFound();

  return (
    <Stack spacing={3} sx={{ maxWidth: 520, mx: "auto" }}>
      <Box>
        <LinkButton
          href="/admin/usuarios"
          variant="text"
          color="inherit"
          size="small"
          startIcon={<ArrowBackRoundedIcon fontSize="small" />}
          sx={{ mb: 1, ml: -1, color: "text.secondary" }}
        >
          Volver a cuentas
        </LinkButton>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Editar cuenta
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {user.name} (@{user.username})
        </Typography>
      </Box>

      {searchParams?.passwordChanged === "1" && <Alert severity="success">Contraseña actualizada correctamente.</Alert>}

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Datos y permisos
        </Typography>
        <AccionForm action={updateUserAction} ok="Cuenta actualizada">
          <Stack spacing={2}>
            <input type="hidden" name="id" value={user.id} />
            <TextField label="Nombre" name="name" defaultValue={user.name} required fullWidth />
            <TextField label="Usuario" name="username" defaultValue={user.username} required fullWidth />
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: 1,
                borderColor: "divider",
                bgcolor: "background.default",
              }}
            >
              <Stack spacing={0.5}>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Checkbox name="isAdmin" size="small" defaultChecked={user.isAdmin} />}
                  label="Administrador"
                />
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Checkbox name="active" size="small" defaultChecked={user.active} />}
                  label="Cuenta activa"
                />
              </Stack>
            </Box>
            <Button type="submit" variant="contained" size="large" startIcon={<SaveRoundedIcon />} fullWidth>
              Guardar cambios
            </Button>
          </Stack>
        </AccionForm>
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          Cambiar contraseña
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Establece una nueva contraseña para esta cuenta.
        </Typography>
        <AccionForm action={changePasswordAction} ok="Contraseña actualizada">
          <Stack spacing={2}>
            <input type="hidden" name="id" value={user.id} />
            <TextField label="Nueva contraseña" name="password" type="password" required fullWidth />
            <Button type="submit" variant="outlined" size="large" startIcon={<LockResetRoundedIcon />} fullWidth>
              Actualizar contraseña
            </Button>
          </Stack>
        </AccionForm>
      </Paper>
    </Stack>
  );
}
