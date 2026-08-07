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
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LinkButton from "@/src/components/LinkButton";
import LinkIconButton from "@/src/components/LinkIconButton";
import ConfirmForm from "@/src/components/ConfirmForm";
import { listCompras, listParticipantesCasa, listCategoriasCasa } from "@/src/lib/queries/casa";
import { deleteCompraCasaAction } from "@/src/lib/actions/casa";
import { formatCents } from "@/src/lib/money";

export default async function ComprasCasaPage(props: PageProps<"/casa/compras">) {
  const searchParams = await props.searchParams;
  const get = (key: string) => {
    const v = searchParams?.[key];
    return typeof v === "string" && v !== "" ? v : undefined;
  };

  const compradorId = get("compradorId") ? Number(get("compradorId")) : undefined;
  const categoriaId = get("categoriaId") ? Number(get("categoriaId")) : undefined;
  const from = get("from") ? new Date(get("from")!) : undefined;
  const to = get("to") ? new Date(get("to")!) : undefined;
  const page = get("page") ? Math.max(1, Number(get("page"))) : 1;
  const pageSize = 20;

  const [{ items: compras, total }, participantes, categorias] = await Promise.all([
    listCompras({ compradorId, categoriaId, from, to }, page, pageSize),
    listParticipantesCasa(),
    listCategoriasCasa(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (compradorId) params.set("compradorId", String(compradorId));
    if (categoriaId) params.set("categoriaId", String(categoriaId));
    if (from) params.set("from", get("from")!);
    if (to) params.set("to", get("to")!);
    params.set("page", String(p));
    return `/casa/compras?${params.toString()}`;
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Compras de la casa</Typography>
        <LinkButton href="/casa/compras/new" variant="contained">
          + Compra
        </LinkButton>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <form>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ flexWrap: "wrap" }}>
            <TextField
              key={`comprador-${compradorId ?? "all"}`}
              select
              label="Comprador"
              name="compradorId"
              defaultValue={compradorId ?? ""}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">Todos</MenuItem>
              {participantes.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.emoji} {p.nombre}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              key={`categoria-${categoriaId ?? "all"}`}
              select
              label="Categoria"
              name="categoriaId"
              defaultValue={categoriaId ?? ""}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">Todas</MenuItem>
              {categorias.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.emoji} {c.nombre}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Desde"
              name="from"
              type="date"
              defaultValue={get("from") ?? ""}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Hasta"
              name="to"
              type="date"
              defaultValue={get("to") ?? ""}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button type="submit" variant="contained">
              Filtrar
            </Button>
            <LinkButton href="/casa/compras" variant="contained">Limpiar</LinkButton>
          </Stack>
        </form>
      </Paper>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Descripcion</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell>Comprador</TableCell>
              <TableCell>Participantes</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Corte</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {compras.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{formatDateOnly(c.fecha)}</TableCell>
                <TableCell>{c.descripcion}</TableCell>
                <TableCell>
                  <Chip size="small" label={`${c.categoria.emoji} ${c.categoria.nombre}`} />
                </TableCell>
                <TableCell>
                  {c.comprador.emoji} {c.comprador.nombre}
                </TableCell>
                <TableCell>{c.participantes.map((p) => `${p.participante.emoji} ${p.participante.nombre}`).join(", ")}</TableCell>
                <TableCell align="right">{formatCents(c.montoCents)}</TableCell>
                <TableCell>{c.corteId ? "cerrada" : "pendiente"}</TableCell>
                <TableCell align="right">
                  {!c.corteId && (
                    <>
                      <LinkIconButton href={`/casa/compras/${c.id}`} size="small" aria-label="editar compra">
                        <EditIcon fontSize="small" />
                      </LinkIconButton>
                      <ConfirmForm
                        action={deleteCompraCasaAction}
                        confirmMessage="¿Eliminar esta compra?"
                        style={{ display: "inline" }}
                      >
                        <input type="hidden" name="id" value={c.id} />
                        <IconButton type="submit" size="small" aria-label="eliminar compra">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ConfirmForm>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {compras.length === 0 && (
              <TableRow>
                <TableCell colSpan={8}>
                  <Typography color="text.secondary">Sin compras todavia.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack direction="row" spacing={2} sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="body2" color="text.secondary">
          {total} compra{total === 1 ? "" : "s"} — pagina {page} de {totalPages}
        </Typography>
        <Stack direction="row" spacing={1}>
          <LinkButton href={pageHref(Math.max(1, page - 1))} disabled={page <= 1} variant="contained">
            Anterior
          </LinkButton>
          <LinkButton href={pageHref(Math.min(totalPages, page + 1))} disabled={page >= totalPages} variant="contained">
            Siguiente
          </LinkButton>
        </Stack>
      </Stack>
    </Stack>
  );
}
