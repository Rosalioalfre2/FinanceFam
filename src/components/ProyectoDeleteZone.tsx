"use client";

import { useState } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Alert from "@mui/material/Alert";
import DeleteForeverRoundedIcon from "@mui/icons-material/DeleteForeverRounded";
import { eliminarProyectoAction } from "@/src/lib/actions/proyectos";
import AccionForm from "@/src/components/AccionForm";

export default function ProyectoDeleteZone({
  proyectoId,
  proyectoNombre,
}: {
  proyectoId: number;
  proyectoNombre: string;
}) {
  const [confirmText, setConfirmText] = useState("");
  const matches = confirmText.trim() === proyectoNombre;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderColor: "error.main",
      }}
    >
      <Stack spacing={2}>
        <Typography variant="h6" color="error.main">
          Zona de peligro
        </Typography>

        <Alert severity="error">
          Eliminar este proyecto borrará de forma permanente todos sus movimientos, categorías, participantes y cortes.
          Esta acción no se puede deshacer.
        </Alert>

        <AccionForm action={eliminarProyectoAction} ok="Proyecto eliminado">
          <Stack spacing={2}>
            <input type="hidden" name="proyectoId" value={proyectoId} />
            <TextField
              label={`Escribe "${proyectoNombre}" para confirmar`}
              name="confirmar"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={proyectoNombre}
              required
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              color="error"
              size="large"
              disabled={!matches}
              startIcon={<DeleteForeverRoundedIcon />}
              fullWidth
            >
              Eliminar proyecto permanentemente
            </Button>
          </Stack>
        </AccionForm>
      </Stack>
    </Paper>
  );
}
