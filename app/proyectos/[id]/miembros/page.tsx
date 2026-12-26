import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import PersonRemoveRoundedIcon from "@mui/icons-material/PersonRemoveRounded";
import ExitToAppRoundedIcon from "@mui/icons-material/ExitToAppRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import { requireProyecto, type Rol } from "@/src/lib/proyectos";
import { listMiembros } from "@/src/lib/queries/proyectos";
import {
  cambiarRolMiembroAction,
  quitarMiembroAction,
} from "@/src/lib/actions/proyectos";
import ConfirmForm from "@/src/components/ConfirmForm";
import EmptyState from "@/src/components/EmptyState";
import AgregarMiembro from "./AgregarMiembro";
import AccionForm from "@/src/components/AccionForm";

const ROL_LABEL: Record<Rol, string> = {
  dueno: "Dueño",
  aprobador: "Aprobador",
  editor: "Editor",
  lector: "Solo lectura",
};

const ROL_COLOR: Record<Rol, "primary" | "secondary" | "default"> = {
  dueno: "primary",
  aprobador: "secondary",
  editor: "secondary",
  lector: "default",
};

export default async function ProyectoMiembrosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, proyecto, esDueno } = await requireProyecto(Number(id));
  const miembros = await listMiembros(proyecto.id);
  const duenosCount = miembros.filter((m) => m.rol === "dueno").length;
  const puedeSalir = !esDueno || duenosCount > 1;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between" }}>
      <Box>
        <Typography variant="h5">
          Miembros del proyecto
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          <strong>Dueño</strong> administra todo, <strong>Aprobador</strong> además aprueba gastos,{" "}
          <strong>Editor</strong> registra y edita movimientos, y{" "}
          <strong>Solo lectura</strong> puede consultar sin modificar.
        </Typography>
      </Box>
        {esDueno && (
          <Box sx={{ flexShrink: 0 }}>
            <AgregarMiembro proyectoId={proyecto.id} />
          </Box>
        )}
      </Stack>

      <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
        <Grid size={12}>
          <Stack spacing={3}>
            <Paper variant="outlined" sx={{ overflow: "hidden" }}>
              <Stack
                direction="row"
                sx={{
                  px: 2.5,
                  py: 2,
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="h6">Personas con acceso</Typography>
                <Chip size="small" label={`${miembros.length}`} variant="outlined" />
              </Stack>

              {miembros.length === 0 ? (
                <EmptyState
                  icon={<GroupRoundedIcon />}
                  title="Sin miembros"
                  description="Agrega miembros para compartir este proyecto."
                />
              ) : (
                <List disablePadding>
                  {miembros.map((m, idx) => {
                    const rol = m.rol as Rol;
                    const esYo = m.userId === user.id;
                    const unicoDueno = rol === "dueno" && duenosCount <= 1;

                    return (
                      <Box key={m.id}>
                        {idx > 0 && <Divider />}
                        <ListItem sx={{ px: 2.5, py: 2, display: "block" }}>
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1.5}
                            sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
                          >
                            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                              <Avatar
                                sx={{
                                  bgcolor: "primary.main",
                                  color: "primary.contrastText",
                                  fontWeight: 700,
                                  fontSize: "0.95rem",
                                }}
                              >
                                {m.user!.name.slice(0, 1).toUpperCase()}
                              </Avatar>
                              <Box sx={{ minWidth: 0 }}>
                                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                                    {m.user!.name}
                                  </Typography>
                                  {esYo && <Chip label="Tú" size="small" variant="outlined" sx={{ height: 20 }} />}
                                  {!esDueno && (
                                    <Chip
                                      label={ROL_LABEL[rol]}
                                      size="small"
                                      color={ROL_COLOR[rol]}
                                      variant="outlined"
                                      sx={{ height: 22 }}
                                    />
                                  )}
                                </Stack>
                                <Typography variant="caption" color="text.secondary">
                                  @{m.user!.username}
                                </Typography>
                              </Box>
                            </Stack>

                            {esDueno && (
                              <Stack
                                direction="row"
                                spacing={1}
                                sx={{ alignItems: "center", flexWrap: "wrap", justifyContent: { xs: "flex-end", sm: "flex-end" } }}
                              >
                                <AccionForm action={cambiarRolMiembroAction} ok="Rol actualizado">
                                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                    <input type="hidden" name="proyectoId" value={proyecto.id} />
                                    <input type="hidden" name="userId" value={m.userId} />
                                    <TextField
                                      select
                                      name="rol"
                                      size="small"
                                      defaultValue={rol}
                                      disabled={unicoDueno}
                                      slotProps={{ select: { native: true } }}
                                      sx={{ minWidth: 130 }}
                                    >
                                      <option value="lector">Solo lectura</option>
                                      <option value="editor">Editor</option>
                                      <option value="aprobador">Aprobador</option>
                                      <option value="dueno">Dueño</option>
                                    </TextField>
                                    <Button type="submit" size="small" variant="outlined" disabled={unicoDueno}>
                                      Guardar
                                    </Button>
                                  </Stack>
                                </AccionForm>

                                {!unicoDueno && (
                                  <ConfirmForm
                                    action={quitarMiembroAction} ok="Listo"
                                    confirmMessage={
                                      esYo
                                        ? "¿Salir de este proyecto? Perderás acceso hasta que otro dueño te vuelva a invitar."
                                        : `¿Quitar a ${m.user!.name} de este proyecto?`
                                    }
                                  >
                                    <input type="hidden" name="proyectoId" value={proyecto.id} />
                                    <input type="hidden" name="userId" value={m.userId} />
                                    <Button
                                      type="submit"
                                      size="small"
                                      variant="outlined"
                                      color="error"
                                      startIcon={<PersonRemoveRoundedIcon fontSize="small" />}
                                    >
                                      {esYo ? "Salir" : "Quitar"}
                                    </Button>
                                  </ConfirmForm>
                                )}
                              </Stack>
                            )}
                          </Stack>
                        </ListItem>
                      </Box>
                    );
                  })}
                </List>
              )}
            </Paper>

            {!esDueno && puedeSalir && (
              <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
                >
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      Salir del proyecto
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Dejarás de ver este proyecto en tu lista. Un dueño puede volver a invitarte cuando quieras.
                    </Typography>
                  </Box>
                  <ConfirmForm
                    action={quitarMiembroAction} ok="Listo"
                    confirmMessage="¿Seguro que quieres salir de este proyecto?"
                  >
                    <input type="hidden" name="proyectoId" value={proyecto.id} />
                    <input type="hidden" name="userId" value={user.id} />
                    <Button
                      type="submit"
                      variant="outlined"
                      color="error"
                      startIcon={<ExitToAppRoundedIcon />}
                      sx={{ flexShrink: 0 }}
                    >
                      Salir del proyecto
                    </Button>
                  </ConfirmForm>
                </Stack>
              </Paper>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
