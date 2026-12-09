"use client";

import { useState } from "react";
import { formatDateOnly } from "@/src/lib/date";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import AmountText from "@/src/components/AmountText";

export type MovimientoPendienteItem = {
  id: number;
  tipo: string;
  montoCents: number;
  fecha: Date | string;
  descripcion: string | null;
  categoria: { emoji: string; nombre: string } | null;
  participante: { emoji: string; nombre: string } | null;
};

export default function CortePendientesCheckboxes({
  movimientos,
}: {
  movimientos: MovimientoPendienteItem[];
}) {
  const [selected, setSelected] = useState<number[]>([]);

  const allSelected = movimientos.length > 0 && selected.length === movimientos.length;

  function toggleOne(id: number) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleAll() {
    setSelected(allSelected ? [] : movimientos.map((m) => m.id));
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
        <Typography variant="body2" color="text.secondary">
          {selected.length} de {movimientos.length} seleccionados
        </Typography>
        <Button size="small" variant="text" onClick={toggleAll}>
          {allSelected ? "Deseleccionar todos" : "Seleccionar todos"}
        </Button>
      </Stack>

      <Stack spacing={1}>
        {movimientos.map((m) => {
          const isIngreso = m.tipo === "ingreso";
          const checked = selected.includes(m.id);
          const titulo =
            m.descripcion ||
            (m.categoria ? `${m.categoria.emoji} ${m.categoria.nombre}` : isIngreso ? "Ingreso" : "Gasto");

          return (
            <Box
              key={m.id}
              sx={{
                px: 1.5,
                py: 1,
                borderRadius: 2.5,
                border: 1,
                borderColor: checked ? "primary.main" : "divider",
                bgcolor: checked ? "action.selected" : "background.default",
                "&:hover": { bgcolor: checked ? "action.selected" : "action.hover" },
              }}
            >
              <FormControlLabel
                sx={{ m: 0, width: "100%", "& .MuiFormControlLabel-label": { flex: 1, minWidth: 0 } }}
                control={
                  <Checkbox
                    name="movimientoIds"
                    value={m.id}
                    checked={checked}
                    onChange={() => toggleOne(m.id)}
                    size="small"
                  />
                }
                label={
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ justifyContent: "space-between", alignItems: "center", pl: 0.5 }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                          {titulo}
                        </Typography>
                        <Chip
                          size="small"
                          label={isIngreso ? "Ingreso" : "Gasto"}
                          color={isIngreso ? "success" : "error"}
                          variant="outlined"
                          sx={{ height: 20, fontSize: "0.7rem" }}
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary" component="div">
                        {formatDateOnly(m.fecha)}
                        {m.categoria && m.descripcion ? ` · ${m.categoria.emoji} ${m.categoria.nombre}` : ""}
                        {m.participante ? ` · ${m.participante.emoji} ${m.participante.nombre}` : ""}
                      </Typography>
                    </Box>
                    <AmountText
                      cents={m.montoCents}
                      kind={isIngreso ? "income" : "expense"}
                      showSign
                      variant="body2"
                    />
                  </Stack>
                }
              />
            </Box>
          );
        })}
      </Stack>

      <Box sx={{ pt: 1 }}>
        <Button type="submit" variant="contained" disabled={selected.length === 0}>
          Agregar {selected.length > 0 ? `(${selected.length})` : ""} al corte
        </Button>
      </Box>
    </Stack>
  );
}
