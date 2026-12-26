"use client";

import { useForm } from "react-hook-form";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import FormDialog from "@/src/components/FormDialog";
import { useAccion } from "@/src/components/useAccion";
import { actualizarCategoriaAction, crearCategoriaAction } from "@/src/lib/actions/proyectos";
import { centsToInput } from "@/src/lib/money";

export default function CategoriaDialog({
  proyectoId,
  categoria,
  onClose,
}: {
  proyectoId: number;
  categoria?: { id: number; nombre: string; emoji: string; presupuestoCents: number | null };
  onClose: () => void;
}) {
  const [pendiente, ejecutar] = useAccion();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: categoria?.nombre ?? "",
      presupuesto: categoria?.presupuestoCents != null ? centsToInput(categoria.presupuestoCents) : "",
    },
  });

  return (
    <FormDialog
      open
      title={categoria ? "Editar categoría" : "Nueva categoría"}
      pendiente={pendiente}
      onClose={onClose}
      onSubmit={handleSubmit((_, e) =>
        ejecutar(categoria ? actualizarCategoriaAction : crearCategoriaAction, new FormData(e!.target), {
          ok: categoria ? "Categoría actualizada" : "Categoría creada",
          error: "No se pudo guardar la categoría. ¿Ya existe una con ese nombre?",
          alTerminar: onClose,
        }),
      )}
    >
      <input type="hidden" name="proyectoId" value={proyectoId} />
      {categoria && <input type="hidden" name="id" value={categoria.id} />}
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
          <EmojiPickerField name="emoji" label="Elige un emoji" defaultValue={categoria?.emoji ?? "🏷️"} />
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
        <TextField
          {...register("presupuesto", { min: { value: 0, message: "No puede ser negativo" } })}
          label="Presupuesto (opcional)"
          type="number"
          error={Boolean(errors.presupuesto)}
          helperText={errors.presupuesto?.message}
          slotProps={{
            htmlInput: { step: "0.01", min: "0", inputMode: "decimal" },
            input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
          }}
        />
      </Stack>
    </FormDialog>
  );
}
