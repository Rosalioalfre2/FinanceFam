import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import Paper from "@mui/material/Paper";
import LinkButton from "@/src/components/LinkButton";
import { listCortesTacuba } from "@/src/lib/queries/tacuba";

export default async function CortesTacubaPage() {
  const cortes = await listCortesTacuba();

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Cortes</Typography>
        <LinkButton href="/tacuba/cortes/new" variant="contained">
          + Corte
        </LinkButton>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Periodo</TableCell>
              <TableCell>Creado por</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {cortes.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  {formatDateOnly(c.startDate)} — {formatDateOnly(c.endDate)}
                </TableCell>
                <TableCell>{c.createdBy.name}</TableCell>
                <TableCell>{c.closedAt ? "cerrado" : "abierto"}</TableCell>
                <TableCell>
                  <LinkButton href={`/tacuba/cortes/${c.id}`} size="small" variant="contained">
                    Ver detalle
                  </LinkButton>
                </TableCell>
              </TableRow>
            ))}
            {cortes.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography color="text.secondary">Sin cortes todavia.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
