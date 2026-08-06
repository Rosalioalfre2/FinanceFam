import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
import { listUsers } from "@/src/lib/queries/users";
import { createUserAction } from "@/src/lib/actions/users";
import LinkIconButton from "@/src/components/LinkIconButton";
import UserAccessCheckboxes from "@/src/components/UserAccessCheckboxes";
import EditIcon from "@mui/icons-material/Edit";

export default async function UsuariosPage() {
  const users = await listUsers();

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Cuentas de usuario</Typography>
      <Typography variant="body2" color="text.secondary">
        Crea cuentas para la familia y controla su acceso a Tacuba y Casa.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, maxWidth: 480 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Nueva cuenta
        </Typography>
        <form action={createUserAction}>
          <Stack spacing={2}>
            <TextField label="Nombre" name="name" required fullWidth />
            <TextField label="Usuario" name="username" required fullWidth />
            <TextField label="Contrasena" name="password" type="password" required fullWidth />
            <UserAccessCheckboxes />
            <Button type="submit" variant="contained">
              Crear cuenta
            </Button>
          </Stack>
        </form>
      </Paper>

      <Paper variant="outlined" sx={{ maxWidth: 480 }}>
        <List dense>
          {users.map((u) => (
            <ListItem
              key={u.id}
              secondaryAction={
                <LinkIconButton href={`/admin/usuarios/${u.id}`} size="small" edge="end" aria-label="editar cuenta">
                  <EditIcon fontSize="small" />
                </LinkIconButton>
              }
            >
              <ListItemText
                primary={`${u.name} — ${u.username}`}
                slotProps={{ secondary: { component: "div" } }}
                secondary={
                  <Stack direction="row" spacing={0.5} sx={{ mt: 0.5, flexWrap: "wrap" }}>
                    {u.isAdmin && <Chip label="Admin" size="small" color="secondary" variant="outlined" />}
                    {u.accessTacuba && <Chip label="Tacuba" size="small" variant="outlined" />}
                    {u.accessCasa && <Chip label="Casa" size="small" variant="outlined" />}
                    {!u.active && <Chip label="Inactiva" size="small" color="error" variant="outlined" />}
                  </Stack>
                }
              />
            </ListItem>
          ))}
          {users.length === 0 && (
            <ListItem>
              <ListItemText primary="Sin cuentas todavia." />
            </ListItem>
          )}
        </List>
      </Paper>
    </Stack>
  );
}
