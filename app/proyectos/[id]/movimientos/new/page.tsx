import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import LinkButton from "@/src/components/LinkButton";
import MovimientoForm from "@/src/components/MovimientoForm";
import { requireProyecto } from "@/src/lib/proyectos";
import { listCategorias, listParticipantes } from "@/src/lib/queries/proyectos";

export default async function NuevoMovimientoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const proyectoId = Number(id);
  const { proyecto, puedeEditar } = await requireProyecto(proyectoId);

  const sp = await searchParams;
  const tipoRaw = typeof sp.tipo === "string" ? sp.tipo : undefined;
  const defaultTipo: "ingreso" | "gasto" = tipoRaw === "ingreso" ? "ingreso" : "gasto";
  const basePath = `/proyectos/${proyectoId}/movimientos`;

  if (!puedeEditar) {
    return (
      <Stack spacing={2.5} sx={{ maxWidth: 640 }}>
        <Typography variant="h5">Nuevo movimiento</Typography>
        <Alert severity="info">
          Tienes acceso de solo lectura en este proyecto, por lo que no puedes registrar nuevos movimientos.
        </Alert>
        <Box>
          <LinkButton href={basePath} variant="outlined" startIcon={<ArrowBackRoundedIcon />}>
            Volver a movimientos
          </LinkButton>
        </Box>
      </Stack>
    );
  }

  const [categorias, participantes] = await Promise.all([
    listCategorias(proyectoId),
    listParticipantes(proyectoId),
  ]);

  const hoy = new Date().toISOString().slice(0, 10);

  return (
    <Stack spacing={2.5}>
      <Box>
        <LinkButton
          href={basePath}
          variant="text"
          color="inherit"
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ mb: 0.5, px: 0.5 }}
        >
          Movimientos
        </LinkButton>
        <Typography variant="h5">Nuevo movimiento</Typography>
        <Typography variant="body2" color="text.secondary">
          Registra un ingreso o gasto en {proyecto.emoji} {proyecto.nombre}.
        </Typography>
      </Box>

      <MovimientoForm
        proyectoId={proyectoId}
        dividirGastos={proyecto.dividirGastos}
        categorias={categorias}
        participantes={participantes}
        defaultTipo={defaultTipo}
        defaultFecha={hoy}
      />
    </Stack>
  );
}
