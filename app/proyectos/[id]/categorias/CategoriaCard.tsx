"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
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
import EmojiPickerField from "@/src/components/EmojiPickerField";
import {
  crearSubcategoriaAction,
  eliminarCategoriaAction,
  eliminarSubcategoriaAction,
} from "@/src/lib/actions/proyectos";
import ConfirmDialog from "@/src/components/ConfirmDialog";
import { formData, useAccion } from "@/src/components/useAccion";
import CategoriaDialog from "./CategoriaDialog";
import { formatCents } from "@/src/lib/money";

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
  const subFormRef = useRef<HTMLFormElement>(null);
  const [editing, setEditing] = useState(false);
  const [borrar, setBorrar] = useState<{ sub?: { id: number; nombre: string } } | null>(null);
  const [isPending, ejecutar] = useAccion();

  const presupuesto = categoria.presupuestoCents;
  const tienePresupuesto = presupuesto != null && presupuesto > 0;
  const pct = tienePresupuesto ? Math.round((categoria.gastadoCents / presupuesto) * 100) : 0;
  const restante = tienePresupuesto ? presupuesto - categoria.gastadoCents : 0;
  const progressColor = pct > 100 ? "error" : pct >= 80 ? "warning" : "success";

  const handleCreateSub = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    ejecutar(crearSubcategoriaAction, new FormData(e.currentTarget), {
      ok: "Subcategoría agregada",
      error: "No se pudo agregar la subcategoría. ¿Ya existe una con ese nombre?",
      alTerminar: () => subFormRef.current?.reset(),
    });
  };

  const confirmarBorrado = () => {
    const sub = borrar?.sub;
    setBorrar(null);
    ejecutar(
      sub ? eliminarSubcategoriaAction : eliminarCategoriaAction,
      formData({ proyectoId, id: sub?.id ?? categoria.id }),
      {
        ok: sub ? "Subcategoría eliminada" : "Categoría eliminada",
        error: "No se pudo eliminar. Verifica que no tenga movimientos asociados.",
      },
    );
  };

  return (
    <Paper variant="outlined" sx={{ p: 2.25, height: "100%", display: "flex", flexDirection: "column", gap: 1.5 }}>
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
                  onClick={() => setBorrar({})}
                  disabled={isPending}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>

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
                  onClick={() => setBorrar({ sub: s })}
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
      {editing && <CategoriaDialog proyectoId={proyectoId} categoria={categoria} onClose={() => setEditing(false)} />}
      <ConfirmDialog
        open={borrar !== null}
        message={
          borrar?.sub
            ? `¿Eliminar la subcategoría "${borrar.sub.nombre}"?`
            : `¿Eliminar la categoría "${categoria.nombre}" y sus subcategorías?`
        }
        onClose={() => setBorrar(null)}
        onConfirm={confirmarBorrado}
      />
    </Paper>
  );
}
