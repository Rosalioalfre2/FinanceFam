import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import type { CategoriaTotal } from "@/src/lib/queries/proyectos";
import { formatCents } from "@/src/lib/money";
import CategoriaBarChart from "@/src/components/charts/CategoriaBarChart";
import EmptyState from "@/src/components/EmptyState";

export default function ReporteCategorias({
  categorias,
  titulo = "Gasto por categoría",
  mostrarPresupuestos = true,
}: {
  categorias: CategoriaTotal[];
  titulo?: string;
  mostrarPresupuestos?: boolean;
}) {
  const conGasto = categorias.filter((c) => c.totalCents > 0);
  const conPresupuesto = mostrarPresupuestos
    ? categorias.filter((c) => c.presupuestoCents != null && c.presupuestoCents > 0)
    : [];

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack spacing={2.5}>
        <Typography variant="h6">{titulo}</Typography>

        {conGasto.length > 0 ? (
          <CategoriaBarChart
            items={conGasto.map((c) => ({
              key: c.categoriaId ?? "sin-categoria",
              emoji: c.emoji,
              nombre: c.nombre,
              totalCents: c.totalCents,
            }))}
          />
        ) : (
          <EmptyState
            compact
            icon={<CategoryRoundedIcon fontSize="small" />}
            title="Sin gastos registrados"
            description="Cuando registres gastos en este periodo verás aquí en qué categorías se fue el dinero."
          />
        )}

        {conPresupuesto.length > 0 && (
          <>
            <Divider />
            <Stack spacing={2}>
              <Typography variant="subtitle1">Avance de presupuesto por categoría</Typography>
              {conPresupuesto.map((c) => {
                const presupuesto = c.presupuestoCents!;
                const pct = Math.round((c.totalCents / presupuesto) * 100);
                const restante = presupuesto - c.totalCents;
                const color = pct >= 100 ? "error" : pct >= 80 ? "warning" : "success";

                return (
                  <Box key={c.categoriaId ?? c.nombre}>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 0.5, flexWrap: "wrap" }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {c.emoji} {c.nombre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {formatCents(c.totalCents)} / {formatCents(presupuesto)} ({pct}%)
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, pct)}
                      color={color}
                      sx={{ height: 8, borderRadius: 99 }}
                    />
                    <Typography
                      variant="caption"
                      color={restante < 0 ? "error.main" : "text.secondary"}
                      sx={{ display: "block", mt: 0.5 }}
                    >
                      {restante >= 0
                        ? `Disponible: ${formatCents(restante)}`
                        : `Excedido por ${formatCents(-restante)}`}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
}
