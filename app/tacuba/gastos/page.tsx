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
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LinkButton from "@/src/components/LinkButton";
import LinkIconButton from "@/src/components/LinkIconButton";
import { listGastosTacuba } from "@/src/lib/queries/tacuba";
import { deleteGastoTacubaAction } from "@/src/lib/actions/tacuba";
import ConfirmForm from "@/src/components/ConfirmForm";
import { formatCents } from "@/src/lib/money";

export default async function GastosTacubaPage() {
  const gastos = await listGastosTacuba(undefined, 200);

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Gastos</Typography>
        <LinkButton href="/tacuba/gastos/new" variant="contained" color="secondary">
          + Gasto
        </LinkButton>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell>Foto</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {gastos.map((g) => (
              <TableRow key={g.id}>
                <TableCell>{formatDateOnly(g.fecha)}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                    <Chip size="small" label={`${g.categoria.emoji} ${g.categoria.nombre}`} />
                    {g.subcategoria && <Chip size="small" variant="outlined" label={`${g.subcategoria.emoji ?? ""} ${g.subcategoria.nombre}`} />}
                  </Stack>
                </TableCell>
                <TableCell align="right">{formatCents(g.montoCents)}</TableCell>
                <TableCell>{g.comentario ?? "—"}</TableCell>
                <TableCell>
                  {g.fotoUrl ? (
                    <a href={g.fotoUrl} target="_blank" rel="noopener noreferrer">
                      ver
                    </a>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell align="right">
                  <LinkIconButton href={`/tacuba/gastos/${g.id}`} size="small" aria-label="editar gasto">
                    <EditIcon fontSize="small" />
                  </LinkIconButton>
                  <ConfirmForm
                    action={deleteGastoTacubaAction}
                    confirmMessage="¿Eliminar este gasto?"
                    style={{ display: "inline" }}
                  >
                    <input type="hidden" name="id" value={g.id} />
                    <IconButton type="submit" size="small" aria-label="eliminar gasto">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </ConfirmForm>
                </TableCell>
              </TableRow>
            ))}
            {gastos.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography color="text.secondary">Sin gastos todavia.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
