import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";
import { requireProyecto } from "@/src/lib/proyectos";
import { gastoPorCategoria, listCategorias } from "@/src/lib/queries/proyectos";
import CategoriaCard from "./CategoriaCard";
import CategoriaCreateForm from "./CategoriaCreateForm";

export default async function CategoriasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proyectoId = Number(id);
  const { puedeEditar } = await requireProyecto(proyectoId);

  const [categorias, gastos] = await Promise.all([
    listCategorias(proyectoId),
    gastoPorCategoria(proyectoId),
  ]);

  const gastoPorId = new Map<number | null, number>(gastos.map((g) => [g.categoriaId, g.totalCents]));
  const sinCategoriaCents = gastoPorId.get(null) ?? 0;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between" }}>
      <Box>
        <Typography variant="h5">Categorías y presupuestos</Typography>
        <Typography variant="body2" color="text.secondary">
          Organiza tus gastos e ingresos y define un presupuesto opcional para controlar cuánto llevas gastado.
        </Typography>
      </Box>
        {puedeEditar && <CategoriaCreateForm proyectoId={proyectoId} />}
      </Stack>

      {categorias.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            icon={<CategoryRoundedIcon />}
            title="Todavía no hay categorías"
            description={
              puedeEditar
                ? "Crea tu primera categoría con el botón (por ejemplo: Supermercado, Servicios o Salud) para ordenar tus movimientos."
                : "Aún no se han configurado categorías en este proyecto."
            }
          />
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {categorias.map((c) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }} key={c.id}>
              <CategoriaCard
                proyectoId={proyectoId}
                puedeEditar={puedeEditar}
                categoria={{
                  id: c.id,
                  nombre: c.nombre,
                  emoji: c.emoji,
                  presupuestoCents: c.presupuestoCents ?? null,
                  gastadoCents: gastoPorId.get(c.id) ?? 0,
                  subcategorias: c.subcategorias,
                }}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {sinCategoriaCents > 0 && (
        <Paper variant="outlined" sx={{ p: 2, maxWidth: 420 }}>
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Box>
              <Typography variant="subtitle2">❔ Sin categoría</Typography>
              <Typography variant="caption" color="text.secondary">
                Gastos registrados sin una categoría asignada
              </Typography>
            </Box>
            <AmountText cents={sinCategoriaCents} kind="expense" variant="subtitle1" sx={{ fontWeight: 700 }} />
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
