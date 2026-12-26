import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { db } from "@/src/prisma/db";
import { crearOrganizacionAction, eliminarOrganizacionAction } from "@/src/lib/actions/organizaciones";
import AccionForm from "@/src/components/AccionForm";
import ConfirmForm from "@/src/components/ConfirmForm";
import LinkButton from "@/src/components/LinkButton";

// El acceso de superadmin lo exige app/admin/layout.tsx (y cada action).
export default async function OrganizacionesPage() {
  const orgs = await db.orm.public.Organizacion.orderBy((o) => o.nombre.asc()).all();

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Organizaciones
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Cada organización tiene su administrador, sus miembros y sus proyectos.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <AccionForm action={crearOrganizacionAction} ok="Organización creada">
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField label="Nombre de la organización" name="nombre" required fullWidth />
            <TextField label="Usuario administrador" name="username" required fullWidth />
            <Button type="submit" variant="contained" sx={{ flexShrink: 0 }}>
              Crear
            </Button>
          </Stack>
        </AccionForm>
      </Paper>

      {orgs.map((o) => (
        <Paper key={o.id} variant="outlined" sx={{ px: 2.5, py: 2 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
            <Typography variant="h6" sx={{ flex: 1 }}>
              {o.nombre}
            </Typography>
            <LinkButton href={`/organizaciones/${o.id}`} variant="outlined" size="small">
              Administrar
            </LinkButton>
            <ConfirmForm
              action={eliminarOrganizacionAction}
              ok="Organización eliminada"
              confirmMessage={`¿Eliminar la organización ${o.nombre}? Solo es posible si no tiene proyectos.`}
            >
              <input type="hidden" name="organizacionId" value={o.id} />
              <Button type="submit" variant="outlined" color="error" size="small">
                Eliminar
              </Button>
            </ConfirmForm>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}
