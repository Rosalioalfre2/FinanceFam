import { notFound } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import AmountText from "@/src/components/AmountText";
import LinkButton from "@/src/components/LinkButton";
import MovimientoForm from "@/src/components/MovimientoForm";
import { formatDateOnly } from "@/src/lib/date";
import { requireProyecto } from "@/src/lib/proyectos";
import {
  getCorte,
  getMovimiento,
  listCategorias,
  listParticipantes,
} from "@/src/lib/queries/proyectos";

export default async function MovimientoDetallePage({
  params,
}: {
  params: Promise<{ id: string; mid: string }>;
}) {
  const { id, mid } = await params;
  const proyectoId = Number(id);
  const movimientoId = Number(mid);
  if (!Number.isInteger(movimientoId)) notFound();

  const { proyecto, puedeEditar } = await requireProyecto(proyectoId);
  const movimiento = await getMovimiento(proyectoId, movimientoId);
  if (!movimiento) notFound();

  const [categorias, participantes, corte] = await Promise.all([
    listCategorias(proyectoId),
    listParticipantes(proyectoId),
    movimiento.corteId ? getCorte(proyectoId, movimiento.corteId) : Promise.resolve(null),
  ]);

  const enCorteCerrado = Boolean(corte?.closedAt);
  const basePath = `/proyectos/${proyectoId}/movimientos`;
  const fechaInput = new Date(movimiento.fecha).toISOString().slice(0, 10);
  const divisionIds = movimiento.divisiones.map((d) => d.participanteId);

  const categoria = categorias.find((c) => c.id === movimiento.categoriaId);
  const subcategoria = categoria?.subcategorias.find((s) => s.id === movimiento.subcategoriaId);
  const participante = participantes.find((p) => p.id === movimiento.participanteId);
  const participantesDivision = participantes.filter((p) => divisionIds.includes(p.id));
  const isIngreso = movimiento.tipo === "ingreso";

  const canEditForm = puedeEditar && !enCorteCerrado;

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
        <Typography variant="h5">
          {canEditForm ? "Editar movimiento" : "Detalle del movimiento"}
        </Typography>
      </Box>

      {enCorteCerrado && (
        <Alert
          severity="warning"
          icon={<LockRoundedIcon />}
          sx={{ maxWidth: 640 }}
          action={
            proyecto.usaCortes && corte ? (
              <LinkButton href={`/proyectos/${proyectoId}/cortes/${corte.id}`} color="inherit" size="small">
                Ver corte
              </LinkButton>
            ) : undefined
          }
        >
          Este movimiento pertenece a un corte cerrado
          {corte?.nombre ? ` (${corte.nombre})` : ""} y ya no se puede editar ni eliminar.
        </Alert>
      )}

      {!puedeEditar && !enCorteCerrado && (
        <Alert severity="info" sx={{ maxWidth: 640 }}>
          Tienes acceso de solo lectura en este proyecto.
        </Alert>
      )}

      {canEditForm ? (
        <MovimientoForm
          proyectoId={proyectoId}
          dividirGastos={proyecto.dividirGastos}
          categorias={categorias}
          participantes={participantes}
          defaultFecha={fechaInput}
          initial={{
            id: movimiento.id,
            tipo: movimiento.tipo === "ingreso" ? "ingreso" : "gasto",
            montoCents: movimiento.montoCents,
            fecha: fechaInput,
            categoriaId: movimiento.categoriaId,
            subcategoriaId: movimiento.subcategoriaId,
            participanteId: movimiento.participanteId,
            descripcion: movimiento.descripcion,
            comentario: movimiento.comentario,
            fotoUrl: movimiento.fotoUrl,
            divisionIds,
          }}
        />
      ) : (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, maxWidth: 640 }}>
          <Stack spacing={2}>
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
              <Chip
                label={isIngreso ? "Ingreso" : "Gasto"}
                color={isIngreso ? "success" : "error"}
                size="small"
              />
              <Typography variant="body2" color="text.secondary">
                {formatDateOnly(movimiento.fecha)}
              </Typography>
            </Stack>

            <AmountText
              cents={movimiento.montoCents}
              kind={isIngreso ? "income" : "expense"}
              showSign
              component="div"
              variant="h3"
            />

            {movimiento.descripcion && (
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {movimiento.descripcion}
              </Typography>
            )}

            <Divider />

            <Stack spacing={1.25}>
              <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Categoría
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>
                  {categoria
                    ? `${categoria.emoji} ${categoria.nombre}${subcategoria ? ` · ${subcategoria.emoji ?? ""} ${subcategoria.nombre}` : ""}`
                    : "Sin categoría"}
                </Typography>
              </Stack>

              {participante && (
                <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {isIngreso ? "Aportó" : "Pagó"}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {participante.emoji} {participante.nombre}
                  </Typography>
                </Stack>
              )}

              {proyecto.dividirGastos && !isIngreso && participantesDivision.length > 0 && (
                <Stack spacing={0.75}>
                  <Typography variant="body2" color="text.secondary">
                    Dividido entre
                  </Typography>
                  <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 0.75 }}>
                    {participantesDivision.map((p) => (
                      <Chip key={p.id} size="small" variant="outlined" label={`${p.emoji} ${p.nombre}`} />
                    ))}
                  </Stack>
                </Stack>
              )}

              {movimiento.comentario && (
                <Box sx={{ pt: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.25 }}>
                    Comentario
                  </Typography>
                  <Typography variant="body2">{movimiento.comentario}</Typography>
                </Box>
              )}

              {movimiento.fotoUrl && (
                <Stack spacing={1} sx={{ pt: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Comprobante
                  </Typography>
                  <Box
                    component="img"
                    src={movimiento.fotoUrl}
                    alt="Comprobante del movimiento"
                    sx={{
                      width: "100%",
                      maxHeight: 320,
                      objectFit: "contain",
                      borderRadius: 2.5,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "background.default",
                    }}
                  />
                  <Box>
                    <Button
                      component="a"
                      href={movimiento.fotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      size="small"
                      variant="outlined"
                      endIcon={<OpenInNewRoundedIcon fontSize="small" />}
                    >
                      Abrir imagen completa
                    </Button>
                  </Box>
                </Stack>
              )}
            </Stack>

            <Box sx={{ pt: 1 }}>
              <LinkButton href={basePath} variant="outlined" startIcon={<ArrowBackRoundedIcon />}>
                Volver a movimientos
              </LinkButton>
            </Box>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
