import { formatDateOnly } from "@/src/lib/date";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import { formatCents } from "@/src/lib/money";

export type TacubaIngresoRow = {
  id: number;
  fecha: Date;
  montoCents: number;
  comentario: string | null;
  fotoUrl: string | null;
  personaId: number;
  persona: { emoji: string; nombre: string };
};

export type TacubaGastoRow = {
  id: number;
  fecha: Date;
  montoCents: number;
  comentario: string | null;
  fotoUrl: string | null;
  categoriaId: number;
  categoria: { emoji: string; nombre: string };
  subcategoria: { nombre: string } | null;
};

type Scope = "corte" | "periodo";

const scopeText: Record<Scope, { titulo: string; vacio: string }> = {
  corte: { titulo: "del corte", vacio: "en este corte" },
  periodo: { titulo: "del periodo", vacio: "en este periodo" },
};

export function FotoThumb({ fotoUrl }: { fotoUrl: string | null }) {
  if (!fotoUrl) return <>—</>;
  return (
    <Button href={fotoUrl} target="_blank" rel="noopener noreferrer" size="small" variant="contained">
      Ver foto
    </Button>
  );
}

export function TacubaAportesYCategorias({
  ingresos,
  gastos,
  scope,
}: {
  ingresos: TacubaIngresoRow[];
  gastos: TacubaGastoRow[];
  scope: Scope;
}) {
  const { vacio } = scopeText[scope];

  const porPersona = new Map<number, { label: string; totalCents: number }>();
  for (const i of ingresos) {
    const label = `${i.persona.emoji} ${i.persona.nombre}`;
    const entry = porPersona.get(i.personaId) ?? { label, totalCents: 0 };
    entry.totalCents += i.montoCents;
    porPersona.set(i.personaId, entry);
  }
  const aportesPorPersona = [...porPersona.values()].sort((a, b) => b.totalCents - a.totalCents);

  const porCategoria = new Map<number, { label: string; totalCents: number }>();
  for (const g of gastos) {
    const label = `${g.categoria.emoji} ${g.categoria.nombre}`;
    const entry = porCategoria.get(g.categoriaId) ?? { label, totalCents: 0 };
    entry.totalCents += g.montoCents;
    porCategoria.set(g.categoriaId, entry);
  }
  const gastosPorCategoria = [...porCategoria.values()].sort((a, b) => b.totalCents - a.totalCents);

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Aporte por persona
          </Typography>
          <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Persona</TableCell>
                <TableCell align="right">Aporto</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {aportesPorPersona.map((p) => (
                <TableRow key={p.label}>
                  <TableCell>{p.label}</TableCell>
                  <TableCell align="right">{formatCents(p.totalCents)}</TableCell>
                </TableRow>
              ))}
              {aportesPorPersona.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography color="text.secondary">Sin ingresos {vacio}.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </TableContainer>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Gasto por categoria
          </Typography>
          <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Categoria</TableCell>
                <TableCell align="right">Gastado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {gastosPorCategoria.map((c) => (
                <TableRow key={c.label}>
                  <TableCell>{c.label}</TableCell>
                  <TableCell align="right">{formatCents(c.totalCents)}</TableCell>
                </TableRow>
              ))}
              {gastosPorCategoria.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography color="text.secondary">Sin gastos {vacio}.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
  );
}

export function TacubaDetalleTablas({
  ingresos,
  gastos,
  scope,
}: {
  ingresos: TacubaIngresoRow[];
  gastos: TacubaGastoRow[];
  scope: Scope;
}) {
  const { titulo, vacio } = scopeText[scope];

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ p: 2 }}>
          <Typography variant="h6">Ingresos {titulo}</Typography>
        </Box>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Persona</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Comprobante</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ingresos.map((i) => (
              <TableRow key={i.id}>
                <TableCell>{formatDateOnly(i.fecha)}</TableCell>
                <TableCell>
                  {i.persona.emoji} {i.persona.nombre}
                </TableCell>
                <TableCell>{i.comentario ?? "—"}</TableCell>
                <TableCell align="right">{formatCents(i.montoCents)}</TableCell>
                <TableCell>
                  <FotoThumb fotoUrl={i.fotoUrl} />
                </TableCell>
              </TableRow>
            ))}
            {ingresos.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography color="text.secondary">Sin ingresos {vacio}.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>

      <Paper variant="outlined">
        <Box sx={{ p: 2 }}>
          <Typography variant="h6">Gastos {titulo}</Typography>
        </Box>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Comprobante</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {gastos.map((g) => (
              <TableRow key={g.id}>
                <TableCell>{formatDateOnly(g.fecha)}</TableCell>
                <TableCell>
                  {g.categoria.emoji} {g.categoria.nombre}
                  {g.subcategoria ? ` / ${g.subcategoria.nombre}` : ""}
                </TableCell>
                <TableCell>{g.comentario ?? "—"}</TableCell>
                <TableCell align="right">{formatCents(g.montoCents)}</TableCell>
                <TableCell>
                  <FotoThumb fotoUrl={g.fotoUrl} />
                </TableCell>
              </TableRow>
            ))}
            {gastos.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography color="text.secondary">Sin gastos {vacio}.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>
    </>
  );
}
