import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import { listUsers } from "@/src/lib/queries/users";
import { createUserAction } from "@/src/lib/actions/users";
import LinkIconButton from "@/src/components/LinkIconButton";
import EmptyState from "@/src/components/EmptyState";
import AccionForm from "@/src/components/AccionForm";

export default async function UsuariosPage() {
  const users = await listUsers();

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Cuentas de usuario
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Crea cuentas para la familia. El acceso a cada proyecto se configura desde la sección Miembros de cada proyecto.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Nueva cuenta
            </Typography>
            <AccionForm action={createUserAction} ok="Cuenta creada">
              <Stack spacing={2}>
                <TextField label="Nombre" name="name" required fullWidth />
                <TextField label="Usuario" name="username" required fullWidth />
                <TextField label="Contraseña" name="password" type="password" required fullWidth />
                <Box
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: 3,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "background.default",
                  }}
                >
                  <FormControlLabel
                    sx={{ m: 0 }}
                    control={<Checkbox name="isAdmin" size="small" />}
                    label="Administrador (puede gestionar cuentas)"
                  />
                </Box>
                <Button type="submit" variant="contained" size="large" startIcon={<PersonAddRoundedIcon />} fullWidth>
                  Crear cuenta
                </Button>
              </Stack>
            </AccionForm>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Stack
              direction="row"
              sx={{ px: 2.5, py: 2, alignItems: "center", justifyContent: "space-between", borderBottom: 1, borderColor: "divider" }}
            >
              <Typography variant="h6">Cuentas registradas</Typography>
              <Chip size="small" label={`${users.length}`} variant="outlined" />
            </Stack>

            {users.length === 0 ? (
              <EmptyState
                icon={<GroupRoundedIcon />}
                title="Sin cuentas todavía"
                description="Crea la primera cuenta usando el formulario."
              />
            ) : (
              <List disablePadding>
                {users.map((u, idx) => (
                  <Box key={u.id}>
                    {idx > 0 && <Divider />}
                    <ListItem
                      sx={{ px: 2.5, py: 1.5 }}
                      secondaryAction={
                        <LinkIconButton
                          href={`/admin/usuarios/${u.id}`}
                          size="small"
                          edge="end"
                          aria-label="Editar cuenta"
                          sx={{ border: 1, borderColor: "divider" }}
                        >
                          <EditRoundedIcon fontSize="small" />
                        </LinkIconButton>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            bgcolor: u.active ? "primary.main" : "action.disabledBackground",
                            color: u.active ? "primary.contrastText" : "text.disabled",
                            fontWeight: 700,
                            fontSize: "0.95rem",
                          }}
                        >
                          {u.name.slice(0, 1).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {u.name}{" "}
                            <Typography component="span" variant="body2" color="text.secondary" sx={{ fontWeight: 400 }}>
                              @{u.username}
                            </Typography>
                          </Typography>
                        }
                        slotProps={{ secondary: { component: "div" } }}
                        secondary={
                          (u.isAdmin || !u.active) && (
                            <Stack direction="row" spacing={0.75} sx={{ mt: 0.75, flexWrap: "wrap", rowGap: 0.5 }}>
                              {u.isAdmin && <Chip label="Admin" size="small" color="secondary" variant="outlined" />}
                              {!u.active && <Chip label="Inactiva" size="small" color="error" />}
                            </Stack>
                          )
                        }
                      />
                    </ListItem>
                  </Box>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
