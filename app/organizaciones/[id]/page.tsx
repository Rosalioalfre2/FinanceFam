import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { db } from "@/src/prisma/db";
import { requireOrgAdmin } from "@/src/lib/organizaciones";
import {
  agregarCuentaOrgAction,
  cambiarRolOrgAction,
  crearCuentaOrgAction,
  quitarDeOrgAction,
  renombrarOrganizacionAction,
} from "@/src/lib/actions/organizaciones";
import AppShell from "@/src/components/AppShell";
import AccionForm from "@/src/components/AccionForm";
import ConfirmForm from "@/src/components/ConfirmForm";

function SelectorRol({ defaultValue = "miembro", size }: { defaultValue?: string; size?: "small" }) {
  return (
    <TextField
      select
      name="rol"
      label="Rol"
      size={size}
      defaultValue={defaultValue}
      slotProps={{ select: { native: true } }}
      sx={{ minWidth: 160 }}
    >
      <option value="miembro">Miembro</option>
      <option value="admin">Administrador</option>
    </TextField>
  );
}

export default async function OrganizacionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, organizacion } = await requireOrgAdmin(Number(id));
  const miembros = await db.orm.public.MiembroOrganizacion.where((m) => m.organizacionId.eq(organizacion.id))
    .include("user", (u) => u.select("id", "name", "username"))
    .all();
  const oculto = <input type="hidden" name="organizacionId" value={organizacion.id} />;

  return (
    <AppShell user={user} section="home">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {organizacion.nombre}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            El <strong>administrador</strong> gestiona las cuentas y todos los proyectos. El <strong>miembro</strong>{" "}
            solo ve los proyectos donde participa.
          </Typography>
        </Box>

        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
          <AccionForm action={renombrarOrganizacionAction} ok="Nombre actualizado">
            {oculto}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField label="Nombre" name="nombre" defaultValue={organizacion.nombre} required fullWidth />
              <Button type="submit" variant="outlined" sx={{ flexShrink: 0 }}>
                Guardar
              </Button>
            </Stack>
          </AccionForm>
        </Paper>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Nueva cuenta
              </Typography>
              <AccionForm action={crearCuentaOrgAction} ok="Cuenta creada">
                {oculto}
                <Stack spacing={2}>
                  <TextField label="Nombre" name="name" required fullWidth />
                  <TextField label="Usuario" name="username" required fullWidth />
                  <TextField label="Contraseña" name="password" type="password" required fullWidth />
                  <SelectorRol />
                  <Button type="submit" variant="contained">
                    Crear cuenta
                  </Button>
                </Stack>
              </AccionForm>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Agregar cuenta existente
              </Typography>
              <AccionForm action={agregarCuentaOrgAction} ok="Cuenta agregada">
                {oculto}
                <Stack spacing={2}>
                  <TextField label="Usuario" name="username" required fullWidth />
                  <SelectorRol />
                  <Button type="submit" variant="contained">
                    Agregar
                  </Button>
                </Stack>
              </AccionForm>
            </Paper>
          </Grid>
        </Grid>

        {miembros.map((m) => (
          <Paper key={m.id} variant="outlined" sx={{ px: 2.5, py: 2 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" } }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {m.user!.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  @{m.user!.username}
                </Typography>
              </Box>
              <AccionForm action={cambiarRolOrgAction} ok="Rol actualizado">
                {oculto}
                <input type="hidden" name="userId" value={m.userId} />
                <Stack direction="row" spacing={1}>
                  <SelectorRol key={m.rol} defaultValue={m.rol} size="small" />
                  <Button type="submit" size="small" variant="outlined">
                    Guardar
                  </Button>
                </Stack>
              </AccionForm>
              <ConfirmForm
                action={quitarDeOrgAction}
                ok="Cuenta quitada"
                confirmMessage={`¿Quitar a ${m.user!.name}? Perderá el acceso a todos los proyectos de la organización.`}
              >
                {oculto}
                <input type="hidden" name="userId" value={m.userId} />
                <Button type="submit" size="small" variant="outlined" color="error">
                  Quitar
                </Button>
              </ConfirmForm>
            </Stack>
          </Paper>
        ))}
      </Stack>
    </AppShell>
  );
}
