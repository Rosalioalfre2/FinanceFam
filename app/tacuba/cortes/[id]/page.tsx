import { formatDateOnly } from "@/src/lib/date";
import { notFound } from "next/navigation";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import Button from "@mui/material/Button";
import {
  getCorteTacuba,
  getIngresosDeCorte,
  getGastosDeCorte,
  listIngresosPendientes,
  listGastosPendientes,
} from "@/src/lib/queries/tacuba";
import { revertCorteTacubaAction, addPendientesACorteTacubaAction } from "@/src/lib/actions/tacuba";
import ConfirmForm from "@/src/components/ConfirmForm";
import PendientesTacubaCheckboxes from "@/src/components/PendientesTacubaCheckboxes";
import CopyPublicLinkButton from "@/src/components/CopyPublicLinkButton";
import { formatCents } from "@/src/lib/money";

export default async function CorteTacubaDetallePage(props: PageProps<"/tacuba/cortes/[id]">) {
  const { id } = await props.params;
  const corteId = Number(id);
  const corte = await getCorteTacuba(corteId);
  if (!corte) notFound();

  const [ingresos, gastos, ingresosPendientes, gastosPendientes] = await Promise.all([
    getIngresosDeCorte(corteId),
    getGastosDeCorte(corteId),
    listIngresosPendientes(),
    listGastosPendientes(),
  ]);

  const ingresoTotalCents = ingresos.reduce((s, i) => s + i.montoCents, 0);
  const gastoTotalCents = gastos.reduce((s, g) => s + g.montoCents, 0);
  const balanceCents = ingresoTotalCents - gastoTotalCents;
  const hayPendientes = ingresosPendientes.length > 0 || gastosPendientes.length > 0;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}>
        <Typography variant="h5">
          Corte {formatDateOnly(corte.startDate)} — {formatDateOnly(corte.endDate)}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", "& > *": { width: { xs: "100%", sm: "auto" } } }}>
          <CopyPublicLinkButton path={`/publico/tacuba/cortes/${corte.id}`} />
          <ConfirmForm action={revertCorteTacubaAction} confirmMessage="¿Revertir este corte? Los ingresos y gastos volveran a quedar pendientes.">
            <input type="hidden" name="id" value={corte.id} />
            <Button type="submit" color="error" variant="contained" sx={{ width: { xs: "100%", sm: "auto" } }}>
              Revertir corte
            </Button>
          </ConfirmForm>
        </Stack>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
          <Stack>
            <Typography variant="overline" color="text.secondary">
              Ingresos
            </Typography>
            <Typography variant="h6">{formatCents(ingresoTotalCents)}</Typography>
          </Stack>
          <Stack>
            <Typography variant="overline" color="text.secondary">
              Gastos
            </Typography>
            <Typography variant="h6">{formatCents(gastoTotalCents)}</Typography>
          </Stack>
          <Stack>
            <Typography variant="overline" color="text.secondary">
              Balance
            </Typography>
            <Typography variant="h6">{formatCents(balanceCents)}</Typography>
          </Stack>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Ingresos del corte
        </Typography>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Persona</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell align="right">Monto</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ingresos.map((i) => (
              <TableRow key={i.id}>
                <TableCell>{formatDateOnly(i.fecha)}</TableCell>
                <TableCell>
                  {i.persona.emoji} {i.persona.nombre}
                </TableCell>
                <TableCell>{i.comentario}</TableCell>
                <TableCell align="right">{formatCents(i.montoCents)}</TableCell>
              </TableRow>
            ))}
            {ingresos.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography color="text.secondary">Sin ingresos en este corte.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Gastos del corte
        </Typography>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell align="right">Monto</TableCell>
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
                <TableCell>{g.comentario}</TableCell>
                <TableCell align="right">{formatCents(g.montoCents)}</TableCell>
              </TableRow>
            ))}
            {gastos.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography color="text.secondary">Sin gastos en este corte.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>

      {hayPendientes && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Agregar pendientes a este corte
          </Typography>
          <form action={addPendientesACorteTacubaAction}>
            <input type="hidden" name="corteId" value={corte.id} />
            <PendientesTacubaCheckboxes ingresos={ingresosPendientes} gastos={gastosPendientes} />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>
              Agregar al corte
            </Button>
          </form>
        </Paper>
      )}
    </Stack>
  );
}
