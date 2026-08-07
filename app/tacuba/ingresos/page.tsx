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
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LinkButton from "@/src/components/LinkButton";
import LinkIconButton from "@/src/components/LinkIconButton";
import { listIngresos } from "@/src/lib/queries/tacuba";
import { deleteIngresoAction } from "@/src/lib/actions/tacuba";
import ConfirmForm from "@/src/components/ConfirmForm";
import { formatCents } from "@/src/lib/money";

export default async function IngresosPage() {
  const ingresos = await listIngresos(undefined, 200);

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Ingresos</Typography>
        <LinkButton href="/tacuba/ingresos/new" variant="contained">
          + Ingreso
        </LinkButton>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Persona</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Comentario</TableCell>
              <TableCell>Foto</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ingresos.map((i) => (
              <TableRow key={i.id}>
                <TableCell>{formatDateOnly(i.fecha)}</TableCell>
                <TableCell>
                  {i.persona.emoji} {i.persona.nombre}
                </TableCell>
                <TableCell align="right">{formatCents(i.montoCents)}</TableCell>
                <TableCell>{i.comentario ?? "—"}</TableCell>
                <TableCell>
                  {i.fotoUrl ? (
                    <a href={i.fotoUrl} target="_blank" rel="noopener noreferrer">
                      ver
                    </a>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell align="right">
                  <LinkIconButton href={`/tacuba/ingresos/${i.id}`} size="small" aria-label="editar ingreso">
                    <EditIcon fontSize="small" />
                  </LinkIconButton>
                  <ConfirmForm
                    action={deleteIngresoAction}
                    confirmMessage="¿Eliminar este ingreso?"
                    style={{ display: "inline" }}
                  >
                    <input type="hidden" name="id" value={i.id} />
                    <IconButton type="submit" size="small" aria-label="eliminar ingreso">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </ConfirmForm>
                </TableCell>
              </TableRow>
            ))}
            {ingresos.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography color="text.secondary">Sin ingresos todavia.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
