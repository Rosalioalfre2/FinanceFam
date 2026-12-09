import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireProyecto } from "@/src/lib/proyectos";
import { listParticipantes } from "@/src/lib/queries/proyectos";
import ParticipantesClient from "./ParticipantesClient";

export default async function ParticipantesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proyectoId = Number(id);
  const { proyecto, puedeEditar } = await requireProyecto(proyectoId);
  const participantes = await listParticipantes(proyectoId);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">Participantes</Typography>
        <Typography variant="body2" color="text.secondary">
          {proyecto.dividirGastos
            ? "Personas que pagan, aportan o entre quienes se dividen los gastos del proyecto. No necesitan cuenta en la app."
            : "Personas que aportan ingresos o pagan gastos en este proyecto. No necesitan cuenta en la app."}
        </Typography>
      </Box>

      <ParticipantesClient
        proyectoId={proyectoId}
        participantes={participantes}
        puedeEditar={puedeEditar}
      />
    </Stack>
  );
}
