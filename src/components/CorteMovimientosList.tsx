"use client";

import { useState } from "react";
import { formatDateOnly } from "@/src/lib/date";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";

export type CorteMovimientoItem = {
  id: number;
  tipo: string;
  montoCents: number;
  fecha: string;
  descripcion: string | null;
  comentario: string | null;
  categoriaLabel: string | null;
  participanteLabel: string | null;
  divisionesCount: number;
};

type Filtro = "todos" | "ingreso" | "gasto";

export default function CorteMovimientosList({
  movimientos,
  dividirGastos,
}: {
  movimientos: CorteMovimientoItem[];
  dividirGastos: boolean;
}) {
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const ingresosCount = movimientos.filter((m) => m.tipo === "ingreso").length;
  const gastosCount = movimientos.filter((m) => m.tipo === "gasto").length;

  const visibles =
    filtro === "todos" ? movimientos : movimientos.filter((m) => m.tipo === filtro);

  if (movimientos.length === 0) {
    return (
      <EmptyState
        compact
        title="Sin movimientos en este corte"
        description="Aún no hay ingresos ni gastos registrados dentro de este corte."
      />
    );
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
        <Chip
          label={`Todos (${movimientos.length})`}
          color={filtro === "todos" ? "primary" : "default"}
          variant={filtro === "todos" ? "filled" : "outlined"}
          onClick={() => setFiltro("todos")}
        />
        <Chip
          label={`Ingresos (${ingresosCount})`}
          color={filtro === "ingreso" ? "success" : "default"}
          variant={filtro === "ingreso" ? "filled" : "outlined"}
          onClick={() => setFiltro("ingreso")}
        />
        <Chip
          label={`Gastos (${gastosCount})`}
          color={filtro === "gasto" ? "error" : "default"}
          variant={filtro === "gasto" ? "filled" : "outlined"}
          onClick={() => setFiltro("gasto")}
        />
      </Stack>

      {visibles.length === 0 ? (
        <EmptyState
          compact
          title={filtro === "ingreso" ? "Sin ingresos en este corte" : "Sin gastos en este corte"}
        />
      ) : (
        <Stack divider={<Divider flexItem />} spacing={0}>
          {visibles.map((m) => {
            const isIngreso = m.tipo === "ingreso";
            const titulo = m.descripcion || m.categoriaLabel || (isIngreso ? "Ingreso" : "Gasto");

            return (
              <Stack
                key={m.id}
                direction="row"
                spacing={1.5}
                sx={{
                  py: 1.25,
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {titulo}
                    </Typography>
                    {m.categoriaLabel && m.descripcion && (
                      <Typography variant="caption" color="text.secondary">
                        {m.categoriaLabel}
                      </Typography>
                    )}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" component="div">
                    {formatDateOnly(m.fecha)}
                    {m.participanteLabel ? ` · ${m.participanteLabel}` : ""}
                    {dividirGastos && !isIngreso && m.divisionesCount > 0
                      ? ` · dividido entre ${m.divisionesCount}`
                      : ""}
                  </Typography>
                  {m.comentario && (
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ fontStyle: "italic" }}>
                      {m.comentario}
                    </Typography>
                  )}
                </Box>
                <AmountText
                  cents={m.montoCents}
                  kind={isIngreso ? "income" : "expense"}
                  showSign
                  variant="body1"
                />
              </Stack>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
