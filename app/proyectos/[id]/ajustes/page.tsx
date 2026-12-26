import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import { requireProyecto } from "@/src/lib/proyectos";
import { actualizarProyectoAction } from "@/src/lib/actions/proyectos";
import { centsToInput } from "@/src/lib/money";
import ProyectoForm from "@/src/components/ProyectoForm";
import ProyectoDeleteZone from "@/src/components/ProyectoDeleteZone";

export default async function ProyectoAjustesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { proyecto, esDueno } = await requireProyecto(Number(id));
  if (!esDueno) redirect(`/proyectos/${proyecto.id}`);

  return (
    <Stack spacing={3} sx={{ maxWidth: 640, mx: "auto" }}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Ajustes del proyecto
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Actualiza el nombre, presupuesto o funciones activas de {proyecto.nombre}.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <ProyectoForm
          action={actualizarProyectoAction}
          proyectoId={proyecto.id}
          submitLabel="Guardar cambios"
          isEdit
          defaultValues={{
            nombre: proyecto.nombre,
            emoji: proyecto.emoji,
            descripcion: proyecto.descripcion,
            presupuesto: proyecto.presupuestoCents != null ? centsToInput(proyecto.presupuestoCents) : "",
            usaCortes: proyecto.usaCortes,
            dividirGastos: proyecto.dividirGastos,
            requiereAprobacion: proyecto.requiereAprobacion,
          }}
        />
      </Paper>

      <ProyectoDeleteZone proyectoId={proyecto.id} proyectoNombre={proyecto.nombre} />
    </Stack>
  );
}
