"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import { crearCategoriaAction } from "@/src/lib/actions/proyectos";

export default function CategoriaCreateForm({ proyectoId }: { proyectoId: number }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await crearCategoriaAction(formData);
        formRef.current?.reset();
        router.refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("unique") || msg.toLowerCase().includes("duplicate")) {
          setError("Ya existe una categoría con ese nombre.");
        } else {
          setError(msg || "No se pudo crear la categoría.");
        }
      }
    });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.5 }}>
        Nueva categoría
      </Typography>
      <form ref={formRef} onSubmit={handleSubmit}>
        <input type="hidden" name="proyectoId" value={proyectoId} />
        <Stack spacing={1.5}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "flex-start" } }}>
            <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue="🏷️" />
            <TextField
              label="Nombre"
              name="nombre"
              required
              fullWidth
              placeholder="Ej. Supermercado, Servicios, Salud..."
            />
            <TextField
              label="Presupuesto (opcional)"
              name="presupuesto"
              type="number"
              placeholder="0.00"
              sx={{ minWidth: { sm: 190 } }}
              slotProps={{
                htmlInput: { step: "0.01", min: "0", inputMode: "decimal" },
                input: {
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={isPending}
              startIcon={<AddRoundedIcon />}
              sx={{ height: { sm: 56 }, whiteSpace: "nowrap", flexShrink: 0 }}
            >
              {isPending ? "Agregando..." : "Agregar"}
            </Button>
          </Stack>
        </Stack>
      </form>
    </Paper>
  );
}
