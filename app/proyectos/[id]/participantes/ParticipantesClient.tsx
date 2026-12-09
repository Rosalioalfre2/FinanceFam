"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import EmptyState from "@/src/components/EmptyState";
import { crearParticipanteAction, eliminarParticipanteAction } from "@/src/lib/actions/proyectos";

export type ParticipanteItem = {
  id: number;
  nombre: string;
  emoji: string;
};

export default function ParticipantesClient({
  proyectoId,
  participantes,
  puedeEditar,
}: {
  proyectoId: number;
  participantes: ParticipanteItem[];
  puedeEditar: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, startCreateTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startCreateTransition(async () => {
      try {
        await crearParticipanteAction(formData);
        formRef.current?.reset();
        router.refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("unique") || msg.toLowerCase().includes("duplicate")) {
          setError("Ya existe un participante con ese nombre en este proyecto.");
        } else {
          setError(msg || "No se pudo agregar el participante.");
        }
      }
    });
  };

  const handleDelete = async (p: ParticipanteItem) => {
    if (
      !window.confirm(
        `¿Eliminar a ${p.emoji} ${p.nombre}? Si tiene movimientos asociados, no se podrá eliminar.`,
      )
    ) {
      return;
    }

    setError(null);
    setDeletingId(p.id);
    const fd = new FormData();
    fd.set("proyectoId", String(proyectoId));
    fd.set("id", String(p.id));

    try {
      await eliminarParticipanteAction(fd);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const isFk =
        msg.toLowerCase().includes("foreign key") ||
        msg.toLowerCase().includes("constraint") ||
        msg.toLowerCase().includes("violates") ||
        msg.toLowerCase().includes("reference");
      setError(
        isFk || !msg
          ? `No se pudo eliminar a "${p.nombre}" porque tiene movimientos o gastos divididos asociados. Primero cambia o elimina esos movimientos.`
          : `No se pudo eliminar a "${p.nombre}": ${msg}`,
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 560 }}>
      {error && (
        <Alert severity="warning" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {puedeEditar && (
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="subtitle1" sx={{ mb: 1.5 }}>
            Nuevo participante
          </Typography>
          <form ref={formRef} onSubmit={handleCreate}>
            <input type="hidden" name="proyectoId" value={proyectoId} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "flex-start" } }}>
              <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="👤" />
              <TextField
                label="Nombre"
                name="nombre"
                required
                fullWidth
                placeholder="Ej. Mamá, Papá, Carlos..."
              />
              <Button
                type="submit"
                variant="contained"
                disabled={isCreating}
                startIcon={<AddRoundedIcon />}
                sx={{ height: { sm: 56 }, whiteSpace: "nowrap", flexShrink: 0 }}
              >
                {isCreating ? "Agregando..." : "Agregar"}
              </Button>
            </Stack>
          </form>
        </Paper>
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
        <Paper variant="outlined">
          <List disablePadding>
            {participantes.map((p, idx) => (
              <Box key={p.id}>
                {idx > 0 && <Divider />}
                <ListItem
                  sx={{ py: 1.25, px: 2 }}
                  secondaryAction={
                    puedeEditar ? (
                      <Tooltip title="Eliminar participante">
                        <span>
                          <IconButton
                            edge="end"
                            size="small"
                            color="error"
                            aria-label={`eliminar a ${p.nombre}`}
                            disabled={deletingId === p.id}
                            onClick={() => handleDelete(p)}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    ) : undefined
                  }
                >
                  <ListItemText
                    primary={
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.2rem",
                          }}
                        >
                          {p.emoji}
                        </Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {p.nombre}
                        </Typography>
                      </Stack>
                    }
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Paper>
      )}
    </Stack>
  );
}
