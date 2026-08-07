import { formatDateOnly } from "@/src/lib/date";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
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
import Alert from "@mui/material/Alert";
import { getCorte, getComprasDeCorte } from "@/src/lib/queries/casa";
import PersonaItemsFilter from "@/src/components/PersonaItemsFilter";
import ComprasDetailTable from "@/src/components/ComprasDetailTable";
import { computeSettlement, computeTransfers, splitCompra } from "@/src/lib/settlement";
import { formatCents } from "@/src/lib/money";
import { rateLimit, getClientIpFromHeaders } from "@/src/lib/rateLimit";

const LIMIT = 60;
const WINDOW_MS = 60_000;

export default async function PublicoCorteDetallePage(props: PageProps<"/publico/casa/cortes/[id]">) {
  const { id } = await props.params;
  const corteId = Number(id);

  const ip = await getClientIpFromHeaders();
  const { ok } = rateLimit(`publico-corte-page:${ip}`, LIMIT, WINDOW_MS);

  return (
    <Box sx={{ minHeight: "100dvh", py: 4 }}>
      <Container maxWidth={false} sx={{ width: "90%" }}>
        {!ok ? (
          <Alert severity="warning">Demasiadas consultas. Intenta de nuevo en un minuto.</Alert>
        ) : (
          <CorteReport corteId={corteId} />
        )}
      </Container>
    </Box>
  );
}

async function CorteReport({ corteId }: { corteId: number }) {
  if (Number.isNaN(corteId)) notFound();

  const corte = await getCorte(corteId);
  if (!corte) notFound();

  const compras = await getComprasDeCorte(corteId);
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
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Corte {formatDateOnly(corte.startDate)} — {formatDateOnly(corte.endDate)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Consulta publica del corte. Sin necesidad de cuenta.
        </Typography>
      </Box>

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
    </Stack>
  );
}
