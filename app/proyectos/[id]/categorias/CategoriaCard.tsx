"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import EmojiPickerField from "@/src/components/EmojiPickerField";
import {
  actualizarCategoriaAction,
  crearSubcategoriaAction,
  eliminarCategoriaAction,
  eliminarSubcategoriaAction,
} from "@/src/lib/actions/proyectos";
import { centsToInput, formatCents } from "@/src/lib/money";

export type CategoriaCardData = {
  id: number;
  nombre: string;
  emoji: string;
  presupuestoCents: number | null;
  gastadoCents: number;
  subcategorias: { id: number; nombre: string; emoji: string | null }[];
};

export default function CategoriaCard({
  proyectoId,
  categoria,
  puedeEditar,
}: {
  proyectoId: number;
  categoria: CategoriaCardData;
  puedeEditar: boolean;
}) {
  const router = useRouter();
  const subFormRef = useRef<HTMLFormElement>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const presupuesto = categoria.presupuestoCents;
  const tienePresupuesto = presupuesto != null && presupuesto > 0;
  const pct = tienePresupuesto ? Math.round((categoria.gastadoCents / presupuesto) * 100) : 0;
  const restante = tienePresupuesto ? presupuesto - categoria.gastadoCents : 0;
  const progressColor = pct > 100 ? "error" : pct >= 80 ? "warning" : "success";

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await actualizarCategoriaAction(formData);
        setEditing(false);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error && err.message ? err.message : "No se pudo actualizar la categoría.");
      }
    });
  };

  const handleDeleteCategoria = () => {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}" y sus subcategorías?`)) return;
    setError(null);
    const fd = new FormData();
    fd.set("proyectoId", String(proyectoId));
    fd.set("id", String(categoria.id));

    startTransition(async () => {
      try {
        await eliminarCategoriaAction(fd);
        router.refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("foreign key") || msg.toLowerCase().includes("constraint") || msg.toLowerCase().includes("violates")) {
          setError("No se puede eliminar esta categoría porque tiene movimientos asociados.");
        } else {
          setError(msg || "No se pudo eliminar la categoría. Verifica que no tenga movimientos asociados.");
        }
      }
    });
  };

  const handleCreateSub = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await crearSubcategoriaAction(formData);
        subFormRef.current?.reset();
        router.refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("unique") || msg.toLowerCase().includes("duplicate")) {
          setError("Ya existe una subcategoría con ese nombre aquí.");
        } else {
          setError(msg || "No se pudo agregar la subcategoría.");
        }
      }
    });
  };

  const handleDeleteSub = (subId: number, subNombre: string) => {
    if (!window.confirm(`¿Eliminar la subcategoría "${subNombre}"?`)) return;
    setError(null);
    const fd = new FormData();
    fd.set("proyectoId", String(proyectoId));
    fd.set("id", String(subId));

    startTransition(async () => {
      try {
        await eliminarSubcategoriaAction(fd);
        router.refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("foreign key") || msg.toLowerCase().includes("constraint")) {
          setError("No se puede eliminar esta subcategoría porque tiene movimientos asociados.");
        } else {
          setError(msg || "No se pudo eliminar la subcategoría.");
        }
      }
    });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2.25, height: "100%", display: "flex", flexDirection: "column", gap: 1.5 }}>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ py: 0.25 }}>
          {error}
        </Alert>
      )}

      {editing ? (
        <form onSubmit={handleUpdate}>
          <input type="hidden" name="proyectoId" value={proyectoId} />
          <input type="hidden" name="id" value={categoria.id} />
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
              <EmojiPickerField name="emoji" label="Emoji" defaultValue={categoria.emoji} size="small" />
              <TextField
                label="Nombre"
                name="nombre"
                size="small"
                required
                fullWidth
                defaultValue={categoria.nombre}
              />
            </Stack>
            <TextField
              label="Presupuesto (vacío para quitar)"
              name="presupuesto"
              size="small"
              type="number"
              fullWidth
              defaultValue={presupuesto != null ? centsToInput(presupuesto) : ""}
              slotProps={{
                htmlInput: { step: "0.01", min: "0", inputMode: "decimal" },
                input: {
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                },
              }}
            />
            <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
              <Button
                type="button"
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<CloseRoundedIcon />}
                onClick={() => setEditing(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="small"
                variant="contained"
                startIcon={<SaveRoundedIcon />}
                disabled={isPending}
              >
                Guardar
              </Button>
            </Stack>
          </Stack>
        </form>
      ) : (
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
          <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
            <span>{categoria.emoji}</span>
            <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {categoria.nombre}
            </Box>
          </Typography>
          {puedeEditar && (
            <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
              <Tooltip title="Editar nombre o presupuesto">
                <IconButton
                  size="small"
                  aria-label="editar categoría"
                  onClick={() => setEditing(true)}
                  disabled={isPending}
                >
                  <EditRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Eliminar categoría">
                <IconButton
                  size="small"
                  color="error"
                  aria-label="eliminar categoría"
                  onClick={handleDeleteCategoria}
                  disabled={isPending}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>
      )}

      {/* Gastado vs Presupuesto */}
      <Box
        sx={{
          p: 1.5,
          borderRadius: 2.5,
          bgcolor: "background.default",
          border: 1,
          borderColor: "divider",
        }}
      >
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: tienePresupuesto ? 0.75 : 0 }}>
          <Typography variant="body2" color="text.secondary">
            Gastado
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {formatCents(categoria.gastadoCents)}
            {tienePresupuesto && (
              <Box component="span" sx={{ fontWeight: 500, color: "text.secondary" }}>
                {" "}
                / {formatCents(presupuesto)}
              </Box>
            )}
          </Typography>
        </Stack>

        {tienePresupuesto ? (
          <Stack spacing={0.5}>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, pct)}
              color={progressColor}
              sx={{ height: 8, borderRadius: 999 }}
            />
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: restante < 0 ? "error.main" : "text.secondary",
                }}
              >
                {restante < 0
                  ? `Excedido por ${formatCents(Math.abs(restante))}`
                  : `Disponible: ${formatCents(restante)}`}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                {pct}%
              </Typography>
            </Stack>
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
            Sin presupuesto definido
          </Typography>
        )}
      </Box>

      {/* Subcategorías */}
      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
          SUBCATEGORÍAS
        </Typography>
        <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 0.75 }}>
          {categoria.subcategorias.map((s) => (
            <Paper
              key={s.id}
              variant="outlined"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.25,
                pl: 1.25,
                pr: puedeEditar ? 0.5 : 1.25,
                py: 0.35,
                borderRadius: 999,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {s.emoji ?? "🏷️"} {s.nombre}
              </Typography>
              {puedeEditar && (
                <IconButton
                  size="small"
                  aria-label={`eliminar subcategoría ${s.nombre}`}
                  onClick={() => handleDeleteSub(s.id, s.nombre)}
                  disabled={isPending}
                  sx={{ p: 0.25 }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 14 }} />
                </IconButton>
              )}
            </Paper>
          ))}
          {categoria.subcategorias.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              Sin subcategorías todavía.
            </Typography>
          )}
        </Stack>
      </Box>

      {/* Agregar subcategoría */}
      {puedeEditar && (
        <>
          <Divider />
          <form ref={subFormRef} onSubmit={handleCreateSub}>
            <input type="hidden" name="proyectoId" value={proyectoId} />
            <input type="hidden" name="categoriaId" value={categoria.id} />
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <EmojiPickerField name="emoji" label="Emoji de subcategoría" defaultValue="🏷️" size="small" />
              <TextField
                label="Nueva subcategoría"
                name="nombre"
                size="small"
                required
                fullWidth
              />
              <Tooltip title="Agregar subcategoría">
                <span>
                  <IconButton
                    type="submit"
                    color="primary"
                    disabled={isPending}
                    aria-label="agregar subcategoría"
                    sx={{
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      "&:hover": { bgcolor: "primary.dark" },
                    }}
                  >
                    <AddRoundedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </form>
        </>
      )}
    </Paper>
  );
}
