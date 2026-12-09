"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { eliminarMovimientoAction } from "@/src/lib/actions/proyectos";

export default function MovimientoDeleteButton({
  proyectoId,
  movimientoId,
}: {
  proyectoId: number;
  movimientoId: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    if (!window.confirm("¿Eliminar este movimiento? Esta acción no se puede deshacer.")) return;
    const fd = new FormData();
    fd.set("proyectoId", String(proyectoId));
    fd.set("id", String(movimientoId));

    startTransition(async () => {
      try {
        await eliminarMovimientoAction(fd);
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error && err.message
            ? err.message
            : "No se pudo eliminar el movimiento.",
        );
      }
    });
  };

  return (
    <>
      <Tooltip title="Eliminar movimiento">
        <span>
          <IconButton
            size="small"
            color="error"
            aria-label="eliminar movimiento"
            disabled={isPending}
            onClick={handleDelete}
          >
            <DeleteOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={5000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setError(null)} variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
