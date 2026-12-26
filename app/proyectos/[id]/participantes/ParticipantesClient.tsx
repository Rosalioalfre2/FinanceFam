"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import ConfirmDialog from "@/src/components/ConfirmDialog";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import EmptyState from "@/src/components/EmptyState";
import FormDialog from "@/src/components/FormDialog";
import { formData, useAccion } from "@/src/components/useAccion";
import {
  actualizarParticipanteAction,
  crearParticipanteAction,
  eliminarParticipanteAction,
} from "@/src/lib/actions/proyectos";

export type ParticipanteItem = { id: number; nombre: string; emoji: string };

function ParticipanteDialog({
  proyectoId,
  participante,
  onClose,
}: {
  proyectoId: number;
  participante?: ParticipanteItem;
  onClose: () => void;
}) {
  const [pendiente, ejecutar] = useAccion();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { nombre: participante?.nombre ?? "" } });

  return (
    <FormDialog
      open
      title={participante ? "Editar participante" : "Nuevo participante"}
      pendiente={pendiente}
      onClose={onClose}
      onSubmit={handleSubmit((_, e) =>
        ejecutar(participante ? actualizarParticipanteAction : crearParticipanteAction, new FormData(e!.target), {
          ok: participante ? "Participante actualizado" : "Participante agregado",
          error: "No se pudo guardar. ¿Ya existe un participante con ese nombre?",
          alTerminar: onClose,
        }),
      )}
    >
      <input type="hidden" name="proyectoId" value={proyectoId} />
      {participante && <input type="hidden" name="id" value={participante.id} />}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
        <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue={participante?.emoji ?? "👤"} />
        <TextField
          {...register("nombre", { validate: (v) => Boolean(v.trim()) || "El nombre es obligatorio" })}
          label="Nombre"
          required
          fullWidth
          autoFocus
          error={Boolean(errors.nombre)}
          helperText={errors.nombre?.message}
        />
      </Stack>
    </FormDialog>
  );
}

export default function ParticipantesClient({
  proyectoId,
  participantes,
  puedeEditar,
}: {
  proyectoId: number;
  participantes: ParticipanteItem[];
  puedeEditar: boolean;
}) {
  // null = cerrado, {} = nuevo, { p } = editar
  const [edicion, setEdicion] = useState<{ p?: ParticipanteItem } | null>(null);
  const [borrar, setBorrar] = useState<ParticipanteItem | null>(null);
  const [pendiente, ejecutar] = useAccion();

  return (
    <Stack spacing={2}>
      {puedeEditar && (
        <Box>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setEdicion({})}>
            Nuevo participante
          </Button>
        </Box>
      )}

      {participantes.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            icon={<GroupRoundedIcon />}
            title="Todavía no hay participantes"
            description={
              puedeEditar
                ? "Agrega las personas que aportan, pagan o comparten gastos en este proyecto. No necesitan cuenta en la app."
                : "Aún no se han registrado participantes en este proyecto."
            }
          />
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {participantes.map((p) => (
            <Grid key={p.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Paper variant="outlined" sx={{ p: 1.5, display: "flex", alignItems: "center", gap: 1.25 }}>
                <Box sx={{ fontSize: "1.5rem" }}>{p.emoji}</Box>
                <Typography noWrap sx={{ fontWeight: 600, flex: 1 }}>
                  {p.nombre}
                </Typography>
                {puedeEditar && (
                  <>
                    <Tooltip title="Editar">
                      <IconButton size="small" aria-label={`editar a ${p.nombre}`} onClick={() => setEdicion({ p })}>
                        <EditRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`eliminar a ${p.nombre}`}
                        disabled={pendiente}
                        onClick={() => setBorrar(p)}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {edicion && <ParticipanteDialog proyectoId={proyectoId} participante={edicion.p} onClose={() => setEdicion(null)} />}
      <ConfirmDialog
        open={borrar !== null}
        message={`¿Eliminar a ${borrar?.emoji} ${borrar?.nombre}? Si tiene movimientos asociados, no se podrá eliminar.`}
        onClose={() => setBorrar(null)}
        onConfirm={() => {
          if (!borrar) return;
          ejecutar(eliminarParticipanteAction, formData({ proyectoId, id: borrar.id }), {
            ok: "Participante eliminado",
            error: "No se pudo eliminar: tiene movimientos o gastos divididos asociados.",
          });
          setBorrar(null);
        }}
      />
    </Stack>
  );
}
