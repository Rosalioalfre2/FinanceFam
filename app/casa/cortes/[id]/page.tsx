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
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import { getCorte, getComprasDeCorte, listComprasPendientes } from "@/src/lib/queries/casa";
import { revertCorteAction, addComprasACorteAction } from "@/src/lib/actions/casa";
import ConfirmForm from "@/src/components/ConfirmForm";
import ComprasPendientesCheckboxes from "@/src/components/ComprasPendientesCheckboxes";
import PersonaItemsFilter from "@/src/components/PersonaItemsFilter";
import ComprasDetailTable from "@/src/components/ComprasDetailTable";
import CopyPublicLinkButton from "@/src/components/CopyPublicLinkButton";
import { computeSettlement, computeTransfers, splitCompra } from "@/src/lib/settlement";
import { formatCents } from "@/src/lib/money";

export default async function CorteDetallePage(props: PageProps<"/casa/cortes/[id]">) {
  const { id } = await props.params;
  const corteId = Number(id);
  const corte = await getCorte(corteId);
  if (!corte) notFound();

  const compras = await getComprasDeCorte(corteId);
  const pendientes = await listComprasPendientes();
  const settlement = computeSettlement(
    compras.map((c) => ({
      montoCents: c.montoCents,
      compradorId: c.compradorId,
      participantIds: c.participantes.map((p) => p.participanteId),
    })),
  );
  const nameById = new Map<number, string>();
  for (const c of compras) {
    nameById.set(c.comprador.id, `${c.comprador.emoji} ${c.comprador.nombre}`);
    for (const p of c.participantes) nameById.set(p.participante.id, `${p.participante.emoji} ${p.participante.nombre}`);
  }

  const totalCents = compras.reduce((s, c) => s + c.montoCents, 0);
  const transfers = computeTransfers(settlement);

  const itemsByComprador: Record<number, { compraId: number; fecha: string; categoriaEmoji: string; descripcion: string; compradorLabel: string; shareCents: number }[]> = {};
  const detailRows = compras.map((c) => {
    const shares = splitCompra({
      montoCents: c.montoCents,
      compradorId: c.compradorId,
      participantIds: c.participantes.map((p) => p.participanteId),
    });
    (itemsByComprador[c.compradorId] ??= []).push({
      compraId: c.id,
      fecha: c.fecha.toISOString(),
      categoriaEmoji: c.categoria.emoji,
      descripcion: c.descripcion,
      compradorLabel: `${c.comprador.emoji} ${c.comprador.nombre}`,
      shareCents: c.montoCents,
    });
    return {
      id: c.id,
      fecha: c.fecha.toISOString(),
      categoriaEmoji: c.categoria.emoji,
      descripcion: c.descripcion,
      comentario: c.comentario,
      compradorLabel: `${c.comprador.emoji} ${c.comprador.nombre}`,
      participantesLabel: c.participantes.map((p) => `${p.participante.emoji} ${p.participante.nombre}`).join(", "),
      montoCents: c.montoCents,
      fotoUrl: c.fotoUrl,
      shares: Object.fromEntries(shares),
    };
  });
  const personasForFilter = settlement.map((s) => ({ id: s.userId, label: nameById.get(s.userId) ?? `#${s.userId}` }));

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" } }}>
        <Typography variant="h5">
          Corte {formatDateOnly(corte.startDate)} — {formatDateOnly(corte.endDate)}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", "& > *": { width: { xs: "100%", sm: "auto" } } }}>
          <CopyPublicLinkButton path={`/publico/casa/cortes/${corte.id}`} />
          <ConfirmForm action={revertCorteAction} confirmMessage="¿Revertir este corte? Las compras volveran a quedar pendientes.">
            <input type="hidden" name="id" value={corte.id} />
            <Button type="submit" color="error" variant="contained" sx={{ width: { xs: "100%", sm: "auto" } }}>
              Revertir corte
            </Button>
          </ConfirmForm>
        </Stack>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Total del corte: {formatCents(totalCents)}
        </Typography>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Persona</TableCell>
              <TableCell align="right">Puso</TableCell>
              <TableCell align="right">Le tocaba</TableCell>
              <TableCell align="right">Resultado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {settlement.map((s) => (
              <TableRow key={s.userId}>
                <TableCell>{nameById.get(s.userId) ?? `#${s.userId}`}</TableCell>
                <TableCell align="right">{formatCents(s.gastadoCents)}</TableCell>
                <TableCell align="right">{formatCents(s.debiaCents)}</TableCell>
                <TableCell align="right">
                  <Chip
                    size="small"
                    color={s.balanceCents > 0 ? "success" : s.balanceCents < 0 ? "error" : "default"}
                    label={
                      s.balanceCents > 0
                        ? `le deben ${formatCents(s.balanceCents)}`
                        : s.balanceCents < 0
                          ? `debe ${formatCents(-s.balanceCents)}`
                          : "en cero"
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Cuánto ha gastado cada persona
        </Typography>
        <PersonaItemsFilter
          personas={settlement.map((s) => ({ id: s.userId, label: nameById.get(s.userId) ?? `#${s.userId}`, totalCents: s.gastadoCents }))}
          itemsByPersona={itemsByComprador}
          totalLabel="Gastó en total"
          amountColumnLabel="Monto"
        />
      </Paper>

      {transfers.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Quién le paga a quién
          </Typography>
          <Stack spacing={0.5}>
            {transfers.map((t, i) => (
              <Typography key={i} variant="body2">
                {nameById.get(t.fromUserId) ?? `#${t.fromUserId}`} le paga {formatCents(t.amountCents)} a{" "}
                {nameById.get(t.toUserId) ?? `#${t.toUserId}`}
              </Typography>
            ))}
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ p: 2 }}>
        <ComprasDetailTable rows={detailRows} personas={personasForFilter} />
      </Paper>

      {pendientes.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Agregar compras pendientes a este corte
          </Typography>
          <form action={addComprasACorteAction}>
            <input type="hidden" name="corteId" value={corte.id} />
            <ComprasPendientesCheckboxes pendientes={pendientes} />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>
              Agregar al corte
            </Button>
          </form>
        </Paper>
      )}
    </Stack>
  );
}
