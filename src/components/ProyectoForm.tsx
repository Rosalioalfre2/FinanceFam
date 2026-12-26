"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import AccionForm from "@/src/components/AccionForm";
import type { Accion } from "@/src/components/useAccion";

export type ProyectoFormDefaults = {
  nombre?: string;
  emoji?: string;
  descripcion?: string | null;
  presupuesto?: string;
  usaCortes?: boolean;
  dividirGastos?: boolean;
  requiereAprobacion?: boolean;
};

export default function ProyectoForm({
  action,
  proyectoId,
  defaultValues,
  submitLabel = "Crear proyecto",
  isEdit = false,
  organizaciones,
}: {
  action: Accion;
  proyectoId?: number;
  defaultValues?: ProyectoFormDefaults;
  submitLabel?: string;
  isEdit?: boolean;
  /** Solo al crear: la organizacion de un proyecto no se cambia despues. */
  organizaciones?: { id: number; nombre: string }[];
}) {
  return (
    <AccionForm action={action} ok="Proyecto guardado">
      <Stack spacing={2.5}>
        {proyectoId != null && <input type="hidden" name="proyectoId" value={proyectoId} />}

        {organizaciones && (
          <TextField
            select
            label="Organización"
            name="organizacionId"
            defaultValue={organizaciones[0]?.id}
            required
            fullWidth
            slotProps={{ select: { native: true } }}
          >
            {organizaciones.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nombre}
              </option>
            ))}
          </TextField>
        )}

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
          <EmojiPickerField name="emoji" label="Ícono del proyecto" defaultValue={defaultValues?.emoji ?? "📁"} />
          <TextField
            label="Nombre del proyecto"
            name="nombre"
            defaultValue={defaultValues?.nombre ?? ""}
            placeholder="Ej. Casa, Vacaciones, Finanzas personales"
            required
            fullWidth
          />
        </Stack>

        <TextField
          label="Descripción (opcional)"
          name="descripcion"
          defaultValue={defaultValues?.descripcion ?? ""}
          placeholder="¿Para qué vas a usar este proyecto?"
          multiline
          rows={2}
          fullWidth
        />

        <TextField
          label="Presupuesto total (opcional)"
          name="presupuesto"
          type="number"
          defaultValue={defaultValues?.presupuesto ?? ""}
          placeholder="0.00"
          fullWidth
          slotProps={{
            htmlInput: { step: "0.01", min: "0", inputMode: "decimal" },
            input: {
              startAdornment: <InputAdornment position="start">$</InputAdornment>,
            },
          }}
          helperText="Si defines un monto, te mostraremos cuánto llevas gastado y te avisaremos al acercarte al límite."
        />

        <Box
          sx={{
            p: 2,
            borderRadius: 3,
            border: 1,
            borderColor: "divider",
            bgcolor: "background.default",
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
            Opciones del proyecto
          </Typography>

          <Stack spacing={1.5} divider={<Divider />}>
            <Stack
              component="label"
              direction="row"
              spacing={2}
              sx={{ alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Usar cortes por periodo (sprints)
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Agrupa movimientos por fechas para cerrar periodos y llevar el control por etapas.
                </Typography>
              </Box>
              <Switch name="usaCortes" defaultChecked={defaultValues?.usaCortes ?? false} />
            </Stack>

            <Stack
              component="label"
              direction="row"
              spacing={2}
              sx={{ alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Dividir gastos entre participantes
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Permite repartir un gasto entre varias personas y calcular quién le debe a quién.
                </Typography>
              </Box>
              <Switch name="dividirGastos" defaultChecked={defaultValues?.dividirGastos ?? false} />
            </Stack>

            <Stack
              component="label"
              direction="row"
              spacing={2}
              sx={{ alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Requerir aprobación de gastos
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Los gastos de los editores quedan por aprobar hasta que un aprobador o dueño los revise. Solo lo
                  aprobado cuenta en los totales.
                </Typography>
              </Box>
              <Switch name="requiereAprobacion" defaultChecked={defaultValues?.requiereAprobacion ?? false} />
            </Stack>
          </Stack>
        </Box>

        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={isEdit ? <SaveRoundedIcon /> : <AddRoundedIcon />}
          fullWidth
        >
          {submitLabel}
        </Button>
      </Stack>
    </AccionForm>
  );
}
