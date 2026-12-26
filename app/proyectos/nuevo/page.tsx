import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { getCurrentUser } from "@/src/lib/auth";
import { crearProyectoAction } from "@/src/lib/actions/proyectos";
import { listOrgsDe } from "@/src/lib/organizaciones";
import AppShell from "@/src/components/AppShell";
import LinkButton from "@/src/components/LinkButton";
import ProyectoForm from "@/src/components/ProyectoForm";

export default async function NuevoProyectoPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/proyectos/nuevo");
  const organizaciones = await listOrgsDe(user.id);
  if (organizaciones.length === 0) redirect("/");

  return (
    <AppShell user={user} section="home">
      <Stack spacing={3} sx={{ maxWidth: 600, mx: "auto" }}>
        <Box>
          <LinkButton
            href="/"
            variant="text"
            color="inherit"
            size="small"
            startIcon={<ArrowBackRoundedIcon fontSize="small" />}
            sx={{ mb: 1, ml: -1, color: "text.secondary" }}
          >
            Volver a mis proyectos
          </LinkButton>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Nuevo proyecto
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Crea un espacio para organizar ingresos, gastos y presupuestos, solo o en familia.
          </Typography>
        </Box>

        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <ProyectoForm organizaciones={organizaciones} action={crearProyectoAction} submitLabel="Crear proyecto" />
        </Paper>
      </Stack>
    </AppShell>
  );
}
