"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormHelperText from "@mui/material/FormHelperText";
import Grid from "@mui/material/Grid";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import FormDialog from "@/src/components/FormDialog";
import FotoField from "@/src/components/FotoField";
import { useAccion } from "@/src/components/useAccion";
import { actualizarMovimientoAction, crearMovimientoAction } from "@/src/lib/actions/proyectos";
import { centsToInput } from "@/src/lib/money";

export type MovimientoCategoriaOption = {
  id: number;
  nombre: string;
  emoji: string;
  subcategorias: { id: number; nombre: string; emoji: string | null }[];
};

export type MovimientoParticipanteOption = { id: number; nombre: string; emoji: string };

export type MovimientoFormProps = {
  proyectoId: number;
  dividirGastos: boolean;
  categorias: MovimientoCategoriaOption[];
  participantes: MovimientoParticipanteOption[];
};

export type MovimientoInitialData = {
  id: number;
  tipo: "ingreso" | "gasto";
  montoCents: number;
  fecha: string; // YYYY-MM-DD
  categoriaId: number | null;
  subcategoriaId: number | null;
  participanteId: number | null;
  descripcion: string | null;
  comentario: string | null;
  fotoUrl: string | null;
  divisionIds: number[];
};

// Se monta solo mientras esta abierto: los valores iniciales salen frescos cada vez.
export default function MovimientoDialog({
  proyectoId,
  dividirGastos,
  categorias,
  participantes,
  tipoInicial = "gasto",
  initial,
  extraAction,
  onClose,
}: MovimientoFormProps & {
  tipoInicial?: "ingreso" | "gasto";
  initial?: MovimientoInitialData;
  extraAction?: React.ReactNode;
  onClose: () => void;
}) {
  const [pendiente, ejecutar] = useAccion();
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      tipo: initial?.tipo ?? tipoInicial,
      monto: initial ? centsToInput(initial.montoCents) : "",
      fecha: dayjs(initial?.fecha),
      descripcion: initial?.descripcion ?? "",
      categoriaId: String(initial?.categoriaId ?? ""),
      subcategoriaId: String(initial?.subcategoriaId ?? ""),
      participanteId: String(initial?.participanteId ?? ""),
      divisionIds: initial?.divisionIds ?? participantes.map((p) => p.id),
      comentario: initial?.comentario ?? "",
    },
  });
  const [tipo, categoriaId, divisionIds] = useWatch({ control, name: ["tipo", "categoriaId", "divisionIds"] });
  const subcategorias = categorias.find((c) => String(c.id) === categoriaId)?.subcategorias ?? [];
  const esIngreso = tipo === "ingreso";
  const color = esIngreso ? "success.main" : "error.main";

  const onSubmit = handleSubmit(
    (_, e) =>
      ejecutar(initial ? actualizarMovimientoAction : crearMovimientoAction, new FormData(e!.target), {
        ok: initial ? "Movimiento actualizado" : "Movimiento registrado",
        error: "No se pudo guardar el movimiento. Recarga la página e inténtalo de nuevo (revisa el tamaño de la foto).",
        alTerminar: onClose,
      }),
    () => toast.error("Completa los campos obligatorios marcados con *"),
  );

  const selector = (
    name: "categoriaId" | "subcategoriaId" | "participanteId",
    label: string,
    requerido: string,
    opciones: { id: number; nombre: string; emoji: string | null }[],
  ) => (
    <Controller
      name={name}
      control={control}
      // sin opciones no se exige: no habria nada que elegir
      rules={{ validate: (v) => opciones.length === 0 || v !== "" || requerido }}
      render={({ field }) => (
        <TextField
          {...field}
          required={opciones.length > 0}
          error={Boolean(errors[name])}
          helperText={errors[name]?.message}
          select
          fullWidth
          label={label}
          onChange={(e) => {
            field.onChange(e);
            if (name === "categoriaId") setValue("subcategoriaId", "");
          }}
        >
          {opciones.length === 0 && <MenuItem value="">Sin opciones</MenuItem>}
          {opciones.map((o) => (
            <MenuItem key={o.id} value={String(o.id)}>
              {o.emoji ?? "🏷️"} {o.nombre}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );

  return (
    <FormDialog
      open
      maxWidth="md"
      title={initial ? "Editar movimiento" : "Nuevo movimiento"}
      submitLabel={initial ? "Guardar cambios" : esIngreso ? "Registrar ingreso" : "Registrar gasto"}
      pendiente={pendiente}
      onClose={onClose}
      onSubmit={onSubmit}
      extraAction={extraAction}
    >
      <input type="hidden" name="proyectoId" value={proyectoId} />
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="tipo" value={tipo} />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2}>
            <Controller
              name="tipo"
              control={control}
              render={({ field }) => (
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  size="small"
                  color={esIngreso ? "success" : "error"}
                  value={field.value}
                  onChange={(_, v) => v && field.onChange(v)}
                  aria-label="Tipo de movimiento"
                >
                  <ToggleButton value="gasto">Gasto</ToggleButton>
                  <ToggleButton value="ingreso">Ingreso</ToggleButton>
                </ToggleButtonGroup>
              )}
            />
            <TextField
              {...register("monto", { validate: (v) => Number(v) >= 0.01 || "Ingresa un monto mayor a cero" })}
              label="Monto"
              type="number"
              autoFocus
              fullWidth
              required
              placeholder="0.00"
              error={Boolean(errors.monto)}
              helperText={errors.monto?.message}
              slotProps={{
                htmlInput: { step: "0.01", min: "0.01", inputMode: "decimal" },
                input: {
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  sx: { fontSize: "1.4rem", fontWeight: 800, color },
                },
              }}
            />
            <Controller
              name="fecha"
              control={control}
              rules={{ validate: (v) => Boolean(v?.isValid()) || "Elige una fecha válida" }}
              render={({ field }) => (
                <>
                  <DatePicker
                    label="Fecha"
                    format="DD/MM/YYYY"
                    value={field.value}
                    onChange={field.onChange}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        error: Boolean(errors.fecha),
                        helperText: errors.fecha?.message,
                      },
                    }}
                  />
                  <input type="hidden" name="fecha" value={field.value?.isValid() ? field.value.format("YYYY-MM-DD") : ""} />
                </>
              )}
            />
            <TextField {...register("descripcion")} label="Descripción" fullWidth />
            {selector("categoriaId", "Categoría", "Elige una categoría", categorias)}
            {subcategorias.length > 0 && selector("subcategoriaId", "Subcategoría", "Elige una subcategoría", subcategorias)}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2}>
            {participantes.length > 0 &&
              selector("participanteId", esIngreso ? "¿Quién aporta?" : "¿Quién pagó?", esIngreso ? "Elige quién aporta" : "Elige quién pagó", participantes)}

            {dividirGastos && !esIngreso && participantes.length > 0 && (
              <Controller
                name="divisionIds"
                control={control}
                rules={{ validate: (v) => esIngreso || v.length > 0 || "Elige al menos una persona" }}
                render={() => (
              <Box>
                <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                  <Typography variant="subtitle2" color={errors.divisionIds ? "error" : undefined}>
                    Dividir gasto entre *
                  </Typography>
                  <Box>
                    <Button size="small" onClick={() => setValue("divisionIds", participantes.map((p) => p.id), { shouldValidate: true })}>
                      Todos
                    </Button>
                    <Button size="small" color="inherit" onClick={() => setValue("divisionIds", [], { shouldValidate: true })}>
                      Ninguno
                    </Button>
                  </Box>
                </Stack>
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                  {participantes.map((p) => {
                    const activo = divisionIds.includes(p.id);
                    return (
                      <Chip
                        key={p.id}
                        label={`${p.emoji} ${p.nombre}`}
                        color={activo ? "primary" : "default"}
                        variant={activo ? "filled" : "outlined"}
                        aria-pressed={activo}
                        onClick={() =>
                          setValue("divisionIds", activo ? divisionIds.filter((x) => x !== p.id) : [...divisionIds, p.id], {
                            shouldValidate: true,
                          })
                        }
                      />
                    );
                  })}
                </Stack>
                {divisionIds.map((id) => (
                  <input key={id} type="hidden" name="divisionIds" value={id} />
                ))}
                {errors.divisionIds && <FormHelperText error>{errors.divisionIds.message}</FormHelperText>}
              </Box>
                )}
              />
            )}

            <TextField {...register("comentario")} label="Comentario" multiline rows={3} fullWidth />
            {initial?.fotoUrl && (
              <Button component="a" href={initial.fotoUrl} target="_blank" rel="noreferrer" size="small">
                Ver comprobante actual
              </Button>
            )}
            <FotoField label={initial?.fotoUrl ? "Cambiar comprobante" : "Subir foto o comprobante"} />
          </Stack>
        </Grid>
      </Grid>
    </FormDialog>
  );
}
