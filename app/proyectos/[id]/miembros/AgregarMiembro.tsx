"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import FormDialog from "@/src/components/FormDialog";
import { useAccion } from "@/src/components/useAccion";
import { agregarMiembroAction } from "@/src/lib/actions/proyectos";

function MiembroDialog({ proyectoId, onClose }: { proyectoId: number; onClose: () => void }) {
  const [pendiente, ejecutar] = useAccion();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { username: "", rol: "editor" } });

  return (
    <FormDialog
      open
      title="Agregar miembro"
      submitLabel="Agregar"
      pendiente={pendiente}
      onClose={onClose}
      onSubmit={handleSubmit((_, e) =>
        ejecutar(agregarMiembroAction, new FormData(e!.target), {
          ok: "Miembro agregado",
          error: "No se pudo agregar: el usuario no existe o ya es miembro.",
          alTerminar: onClose,
        }),
      )}
    >
      <input type="hidden" name="proyectoId" value={proyectoId} />
      <Stack spacing={2}>
        <TextField
          {...register("username", { validate: (v) => Boolean(v.trim()) || "Escribe el usuario" })}
          label="Usuario"
          required
          autoFocus
          error={Boolean(errors.username)}
          helperText={errors.username?.message ?? "Nombre de usuario de una cuenta activa."}
        />
        <TextField {...register("rol")} select label="Rol" defaultValue="editor">
          <MenuItem value="lector">Solo lectura</MenuItem>
          <MenuItem value="editor">Editor</MenuItem>
          <MenuItem value="aprobador">Aprobador</MenuItem>
          <MenuItem value="dueno">Dueño</MenuItem>
        </TextField>
      </Stack>
    </FormDialog>
  );
}

export default function AgregarMiembro({ proyectoId }: { proyectoId: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => setOpen(true)}>
        Agregar miembro
      </Button>
      {open && <MiembroDialog proyectoId={proyectoId} onClose={() => setOpen(false)} />}
    </>
  );
}
