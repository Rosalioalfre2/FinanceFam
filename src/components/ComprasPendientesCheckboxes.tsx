"use client";

import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import { formatCents } from "@/src/lib/money";

type Pendiente = {
  id: number;
  descripcion: string;
  montoCents: number;
  fecha: Date | string;
  categoria: { emoji: string };
  comprador: { emoji: string; nombre: string };
};

export default function ComprasPendientesCheckboxes({ pendientes }: { pendientes: Pendiente[] }) {
  return (
    <Stack spacing={0.5}>
      {pendientes.map((c) => (
        <FormControlLabel
          key={c.id}
          control={<Checkbox name="compraIds" value={c.id} />}
          label={`${c.categoria.emoji} ${c.descripcion} — ${formatCents(c.montoCents)} · ${formatDateOnly(c.fecha)} · ${c.comprador.emoji} ${c.comprador.nombre}`}
        />
      ))}
    </Stack>
  );
}
