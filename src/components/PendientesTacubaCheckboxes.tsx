"use client";

import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import { formatCents } from "@/src/lib/money";

type IngresoPendiente = {
  id: number;
  montoCents: number;
  fecha: Date | string;
  persona: { emoji: string; nombre: string };
};

type GastoPendiente = {
  id: number;
  montoCents: number;
  fecha: Date | string;
  categoria: { emoji: string; nombre: string };
};

export default function PendientesTacubaCheckboxes({
  ingresos,
  gastos,
}: {
  ingresos: IngresoPendiente[];
  gastos: GastoPendiente[];
}) {
  return (
    <Stack spacing={2}>
      <Stack spacing={0.5}>
        <Typography variant="subtitle2">Ingresos</Typography>
        {ingresos.map((i) => (
          <FormControlLabel
            key={i.id}
            control={<Checkbox name="ingresoIds" value={i.id} />}
            label={`${i.persona.emoji} ${i.persona.nombre} — ${formatCents(i.montoCents)} · ${formatDateOnly(i.fecha)}`}
          />
        ))}
        {ingresos.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Sin ingresos pendientes.
          </Typography>
        )}
      </Stack>

      <Stack spacing={0.5}>
        <Typography variant="subtitle2">Gastos</Typography>
        {gastos.map((g) => (
          <FormControlLabel
            key={g.id}
            control={<Checkbox name="gastoIds" value={g.id} />}
            label={`${g.categoria.emoji} ${g.categoria.nombre} — ${formatCents(g.montoCents)} · ${formatDateOnly(g.fecha)}`}
          />
        ))}
        {gastos.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Sin gastos pendientes.
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}
