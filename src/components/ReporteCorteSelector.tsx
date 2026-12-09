"use client";

import { useRouter } from "next/navigation";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";

export type CorteOption = {
  id: number;
  label: string;
};

export default function ReporteCorteSelector({
  proyectoId,
  cortes,
  selectedId,
}: {
  proyectoId: number;
  cortes: CorteOption[];
  selectedId: number;
}) {
  const router = useRouter();

  return (
    <TextField
      select
      size="small"
      label="Elegir corte"
      value={selectedId}
      onChange={(e) => {
        router.push(`/proyectos/${proyectoId}/reportes?periodo=corte&corteId=${e.target.value}`);
      }}
      sx={{ minWidth: { xs: "100%", sm: 280 } }}
    >
      {cortes.map((c) => (
        <MenuItem key={c.id} value={c.id}>
          {c.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
