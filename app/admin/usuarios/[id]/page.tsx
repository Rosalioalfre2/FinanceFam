import { notFound } from "next/navigation";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import { getUser } from "@/src/lib/queries/users";
import { updateUserAction, changePasswordAction } from "@/src/lib/actions/users";
import UserAccessCheckboxes from "@/src/components/UserAccessCheckboxes";

export default async function EditUsuarioPage(props: PageProps<"/admin/usuarios/[id]">) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const user = await getUser(Number(id));
  if (!user) notFound();

  return (
    <Stack spacing={3} sx={{ maxWidth: 480 }}>
      <Typography variant="h5">Editar cuenta</Typography>

      {searchParams?.passwordChanged === "1" && <Alert severity="success">Contrasena actualizada.</Alert>}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <form action={updateUserAction}>
          <Stack spacing={2}>
            <input type="hidden" name="id" value={user.id} />
            <TextField label="Nombre" name="name" defaultValue={user.name} required fullWidth />
            <TextField label="Usuario" name="username" defaultValue={user.username} required fullWidth />
            <UserAccessCheckboxes
              defaultValues={{
                accessTacuba: user.accessTacuba,
                accessCasa: user.accessCasa,
                isAdmin: user.isAdmin,
                active: user.active,
              }}
            />
            <Button type="submit" variant="contained" size="large">
              Guardar cambios
            </Button>
          </Stack>
        </form>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          Cambiar contrasena
        </Typography>
        <form action={changePasswordAction}>
          <Stack spacing={2}>
            <input type="hidden" name="id" value={user.id} />
            <TextField label="Nueva contrasena" name="password" type="password" required fullWidth />
            <Button type="submit" variant="contained">
              Actualizar contrasena
            </Button>
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}
