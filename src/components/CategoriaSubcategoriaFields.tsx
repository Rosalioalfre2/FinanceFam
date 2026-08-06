"use client";

import { useState } from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";

type Categoria = {
  id: number;
  nombre: string;
  emoji: string;
  subcategorias: { id: number; nombre: string; emoji: string | null }[];
};

export default function CategoriaSubcategoriaFields({
  categorias,
  defaultCategoriaId = "",
  defaultSubcategoriaId = "",
}: {
  categorias: Categoria[];
  defaultCategoriaId?: number | "";
  defaultSubcategoriaId?: number | "";
}) {
  const [categoriaId, setCategoriaId] = useState<number | "">(defaultCategoriaId);
  const activa = categorias.find((c) => c.id === categoriaId);

  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Categoria"
        name="categoriaId"
        required
        fullWidth
        value={categoriaId}
        onChange={(e) => setCategoriaId(Number(e.target.value))}
      >
        {categorias.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.emoji} {c.nombre}
          </MenuItem>
        ))}
      </TextField>

      {activa && activa.subcategorias.length > 0 && (
        <TextField select label="Subcategoria (opcional)" name="subcategoriaId" fullWidth defaultValue={defaultSubcategoriaId}>
          <MenuItem value="">—</MenuItem>
          {activa.subcategorias.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.emoji ?? "🏷️"} {s.nombre}
            </MenuItem>
          ))}
        </TextField>
      )}
    </Stack>
  );
}
