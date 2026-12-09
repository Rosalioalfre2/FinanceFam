"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormLabel from "@mui/material/FormLabel";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import FotoField from "@/src/components/FotoField";
import LinkButton from "@/src/components/LinkButton";
import {
  actualizarMovimientoAction,
  crearMovimientoAction,
  eliminarMovimientoAction,
} from "@/src/lib/actions/proyectos";
import { centsToInput } from "@/src/lib/money";

export type MovimientoCategoriaOption = {
  id: number;
  nombre: string;
  emoji: string;
  subcategorias: { id: number; nombre: string; emoji: string | null }[];
};

export type MovimientoParticipanteOption = {
  id: number;
  nombre: string;
  emoji: string;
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

function isNextRedirectError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("digest" in err)) return false;
  return String((err as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT");
}

function friendlyErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    if (err.message.includes("corte cerrado")) {
      return "Este movimiento pertenece a un corte cerrado y no se puede modificar ni eliminar.";
    }
    return err.message;
  }
  return fallback;
}

export default function MovimientoForm({
  proyectoId,
  dividirGastos,
  categorias,
  participantes,
  defaultTipo = "gasto",
  defaultFecha,
  initial,
}: {
  proyectoId: number;
  dividirGastos: boolean;
  categorias: MovimientoCategoriaOption[];
  participantes: MovimientoParticipanteOption[];
  defaultTipo?: "ingreso" | "gasto";
  defaultFecha: string;
  initial?: MovimientoInitialData;
}) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [tipo, setTipo] = useState<"ingreso" | "gasto">(initial?.tipo ?? defaultTipo);
  const [categoriaId, setCategoriaId] = useState<number | "">(initial?.categoriaId ?? "");
  const [subcategoriaId, setSubcategoriaId] = useState<number | "">(initial?.subcategoriaId ?? "");
  const [participanteId, setParticipanteId] = useState<number | "">(initial?.participanteId ?? "");
  const [divisionIds, setDivisionIds] = useState<number[]>(() => {
    if (initial) return initial.divisionIds;
    return participantes.map((p) => p.id);
  });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const categoriaActiva = categorias.find((c) => c.id === categoriaId);
  const subcategorias = categoriaActiva?.subcategorias ?? [];

  const handleCategoriaChange = (val: string) => {
    const nextId = val === "" ? "" : Number(val);
    setCategoriaId(nextId);
    setSubcategoriaId("");
  };

  const toggleDivision = (id: number) => {
    setDivisionIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        if (isEdit) {
          await actualizarMovimientoAction(formData);
        } else {
          await crearMovimientoAction(formData);
        }
      } catch (err) {
        if (isNextRedirectError(err)) throw err;
        setError(friendlyErrorMessage(err, "No se pudo guardar el movimiento. Revisa los datos e intenta de nuevo."));
      }
    });
  };

  const handleDelete = () => {
    if (!initial) return;
    if (!window.confirm("¿Eliminar este movimiento? Esta acción no se puede deshacer.")) return;
    setError(null);

    const fd = new FormData();
    fd.set("proyectoId", String(proyectoId));
    fd.set("id", String(initial.id));

    startDeleteTransition(async () => {
      try {
        await eliminarMovimientoAction(fd);
        router.push(`/proyectos/${proyectoId}/movimientos`);
        router.refresh();
      } catch (err) {
        if (isNextRedirectError(err)) throw err;
        setError(friendlyErrorMessage(err, "No se pudo eliminar el movimiento."));
      }
    });
  };

  const busy = isPending || isDeleting;
  const isIngreso = tipo === "ingreso";

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, maxWidth: 640 }}>
      <form onSubmit={handleSubmit}>
        <input type="hidden" name="proyectoId" value={proyectoId} />
        {initial && <input type="hidden" name="id" value={initial.id} />}
        <input type="hidden" name="tipo" value={tipo} />

        <Stack spacing={2.5}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Selector Ingreso / Gasto */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
              TIPO DE MOVIMIENTO
            </Typography>
            <Box
              role="radiogroup"
              aria-label="Tipo de movimiento"
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1,
                p: 0.5,
                borderRadius: 3,
                bgcolor: "background.default",
                border: 1,
                borderColor: "divider",
              }}
            >
              <Button
                type="button"
                role="radio"
                aria-checked={!isIngreso}
                onClick={() => setTipo("gasto")}
                startIcon={<ArrowDownwardRoundedIcon />}
                variant={!isIngreso ? "contained" : "text"}
                color={!isIngreso ? "error" : "inherit"}
                sx={{
                  py: 1.25,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  color: !isIngreso ? undefined : "text.secondary",
                }}
              >
                Gasto
              </Button>
              <Button
                type="button"
                role="radio"
                aria-checked={isIngreso}
                onClick={() => setTipo("ingreso")}
                startIcon={<ArrowUpwardRoundedIcon />}
                variant={isIngreso ? "contained" : "text"}
                color={isIngreso ? "success" : "inherit"}
                sx={{
                  py: 1.25,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  color: isIngreso ? undefined : "text.secondary",
                }}
              >
                Ingreso
              </Button>
            </Box>
          </Box>

          {/* Monto grande */}
          <TextField
            label="Monto"
            name="monto"
            type="number"
            required
            fullWidth
            placeholder="0.00"
            defaultValue={initial ? centsToInput(initial.montoCents) : ""}
            slotProps={{
              htmlInput: {
                step: "0.01",
                min: "0.01",
                inputMode: "decimal",
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Typography
                      component="span"
                      sx={{
                        fontSize: "1.5rem",
                        fontWeight: 800,
                        color: isIngreso ? "success.main" : "error.main",
                      }}
                    >
                      $
                    </Typography>
                  </InputAdornment>
                ),
                sx: {
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  fontVariantNumeric: "tabular-nums",
                  color: isIngreso ? "success.main" : "error.main",
                },
              },
            }}
          />

          {/* Fecha */}
          <TextField
            label="Fecha"
            name="fecha"
            type="date"
            required
            fullWidth
            defaultValue={initial?.fecha ?? defaultFecha}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {/* Descripción */}
          <TextField
            label="Descripción (opcional)"
            name="descripcion"
            fullWidth
            defaultValue={initial?.descripcion ?? ""}
            placeholder={isIngreso ? "Ej. Aporte quincenal, pago de renta..." : "Ej. Supermercado, recibo de luz..."}
          />

          {/* Categoría y Subcategoría (opcionales) */}
          <Stack spacing={2}>
            <TextField
              select
              label="Categoría (opcional)"
              name="categoriaId"
              fullWidth
              value={categoriaId}
              onChange={(e) => handleCategoriaChange(e.target.value)}
              helperText={
                categorias.length === 0 ? "Aún no hay categorías en este proyecto. Puedes crearlas en Categorías." : undefined
              }
            >
              <MenuItem value="">Sin categoría</MenuItem>
              {categorias.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.emoji} {c.nombre}
                </MenuItem>
              ))}
            </TextField>

            {subcategorias.length > 0 && (
              <TextField
                select
                label="Subcategoría (opcional)"
                name="subcategoriaId"
                fullWidth
                value={subcategoriaId}
                onChange={(e) => setSubcategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
              >
                <MenuItem value="">Sin subcategoría</MenuItem>
                {subcategorias.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.emoji ?? "🏷️"} {s.nombre}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>

          {/* Participante ("Quién") */}
          {participantes.length > 0 && (
            <TextField
              select
              label={isIngreso ? "¿Quién aporta? (opcional)" : "¿Quién pagó? (opcional)"}
              name="participanteId"
              fullWidth
              value={participanteId}
              onChange={(e) => setParticipanteId(e.target.value === "" ? "" : Number(e.target.value))}
            >
              <MenuItem value="">Sin especificar</MenuItem>
              {participantes.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.emoji} {p.nombre}
                </MenuItem>
              ))}
            </TextField>
          )}

          {/* División de gastos entre participantes */}
          {dividirGastos && !isIngreso && participantes.length > 0 && (
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                border: 1,
                borderColor: "divider",
                bgcolor: "background.default",
              }}
            >
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                <FormLabel component="legend" sx={{ fontSize: "0.85rem", fontWeight: 700 }}>
                  Dividir gasto entre
                </FormLabel>
                <Stack direction="row" spacing={1}>
                  <Button
                    type="button"
                    size="small"
                    variant="text"
                    onClick={() => setDivisionIds(participantes.map((p) => p.id))}
                    sx={{ minHeight: 28, px: 1, fontSize: "0.78rem" }}
                  >
                    Todos
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="text"
                    color="inherit"
                    onClick={() => setDivisionIds([])}
                    sx={{ minHeight: 28, px: 1, fontSize: "0.78rem" }}
                  >
                    Ninguno
                  </Button>
                </Stack>
              </Stack>
              <FormGroup sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 0.5 }}>
                {participantes.map((p) => {
                  const checked = divisionIds.includes(p.id);
                  return (
                    <FormControlLabel
                      key={p.id}
                      sx={{
                        m: 0,
                        px: 1,
                        py: 0.25,
                        borderRadius: 2,
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                      control={
                        <Checkbox
                          name="divisionIds"
                          value={p.id}
                          size="small"
                          checked={checked}
                          onChange={() => toggleDivision(p.id)}
                        />
                      }
                      label={`${p.emoji} ${p.nombre}`}
                    />
                  );
                })}
              </FormGroup>
            </Box>
          )}

          {/* Comentario */}
          <TextField
            label="Comentario o nota (opcional)"
            name="comentario"
            multiline
            rows={2}
            fullWidth
            defaultValue={initial?.comentario ?? ""}
            placeholder="Detalles extra si quieres recordar algo..."
          />

          {/* Foto / Comprobante */}
          <Stack spacing={1.25}>
            {initial?.fotoUrl && (
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  p: 1.25,
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "background.default",
                }}
              >
                <Box
                  component="img"
                  src={initial.fotoUrl}
                  alt="Comprobante actual"
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    objectFit: "cover",
                    border: 1,
                    borderColor: "divider",
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Comprobante actual
                  </Typography>
                  <Button
                    component="a"
                    href={initial.fotoUrl}
                    target="_blank"
                    rel="noreferrer"
                    size="small"
                    endIcon={<OpenInNewRoundedIcon fontSize="small" />}
                    sx={{ px: 0, minHeight: 28 }}
                  >
                    Ver imagen completa
                  </Button>
                </Box>
              </Stack>
            )}
            <FotoField
              label={initial?.fotoUrl ? "Cambiar foto o comprobante (opcional)" : "Subir foto o comprobante (opcional)"}
            />
          </Stack>

          {/* Botones de acción */}
          <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={1.5} sx={{ pt: 1 }}>
            <LinkButton
              href={`/proyectos/${proyectoId}/movimientos`}
              variant="outlined"
              color="inherit"
              fullWidth
              disabled={busy}
            >
              Cancelar
            </LinkButton>
            <Button
              type="submit"
              variant="contained"
              color={isIngreso ? "success" : "primary"}
              size="large"
              fullWidth
              disabled={busy}
            >
              {isPending ? "Guardando..." : isEdit ? "Guardar cambios" : isIngreso ? "Registrar ingreso" : "Registrar gasto"}
            </Button>
          </Stack>

          {/* Eliminar en edición */}
          {isEdit && (
            <>
              <Divider />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  ¿Te equivocaste al registrarlo?
                </Typography>
                <Button
                  type="button"
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<DeleteOutlineRoundedIcon />}
                  onClick={handleDelete}
                  disabled={busy}
                >
                  {isDeleting ? "Eliminando..." : "Eliminar movimiento"}
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </form>
    </Paper>
  );
}
