import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import BalanceRoundedIcon from "@mui/icons-material/BalanceRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import { computeSettlement, computeTransfers, type CompraForSplit } from "@/src/lib/settlement";
import { formatCents } from "@/src/lib/money";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";

export type GastoParaLiquidacion = {
  id: number;
  tipo: string;
  montoCents: number;
  participanteId: number | null;
  participante: { id: number; nombre: string; emoji: string } | null;
  divisiones: { participanteId: number }[];
};

export type ParticipanteBasico = {
  id: number;
  nombre: string;
  emoji: string;
};

export default function ReporteLiquidacion({
  movimientos,
  participantes,
  titulo = "Liquidación: quién le debe a quién",
}: {
  movimientos: GastoParaLiquidacion[];
  participantes: ParticipanteBasico[];
  titulo?: string;
}) {
  const gastos = movimientos.filter((m) => m.tipo === "gasto");
  const validos: CompraForSplit[] = [];
  let ignoradosCount = 0;
  let ignoradosCents = 0;

  const nameById = new Map<number, string>();
  for (const p of participantes) {
    nameById.set(p.id, `${p.emoji} ${p.nombre}`);
  }

  for (const g of gastos) {
    if (g.participante) {
      nameById.set(g.participante.id, `${g.participante.emoji} ${g.participante.nombre}`);
    }
    if (g.participanteId != null && g.divisiones.length > 0) {
      validos.push({
        montoCents: g.montoCents,
        compradorId: g.participanteId,
        participantIds: g.divisiones.map((d) => d.participanteId),
      });
    } else {
      ignoradosCount += 1;
      ignoradosCents += g.montoCents;
    }
  }

  const settlement = computeSettlement(validos);
  const transfers = computeTransfers(settlement);
  const totalLiquidadoCents = validos.reduce((s, c) => s + c.montoCents, 0);

  const labelDe = (id: number) => nameById.get(id) ?? `Participante #${id}`;

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
          <Typography variant="h6">{titulo}</Typography>
          {validos.length > 0 && (
            <Typography variant="body2" color="text.secondary">
              Sobre {validos.length} {validos.length === 1 ? "gasto" : "gastos"} ({formatCents(totalLiquidadoCents)})
            </Typography>
          )}
        </Stack>

        {ignoradosCount > 0 && (
          <Alert severity="warning">
            {ignoradosCount === 1
              ? `1 gasto (${formatCents(ignoradosCents)}) no se incluyó en la liquidación porque le falta indicar quién pagó o entre quiénes se divide.`
              : `${ignoradosCount} gastos (${formatCents(ignoradosCents)}) no se incluyeron en la liquidación porque les falta indicar quién pagó o entre quiénes se dividen.`}
          </Alert>
        )}

        {settlement.length === 0 ? (
          <EmptyState
            compact
            icon={<BalanceRoundedIcon fontSize="small" />}
            title="Sin gastos divididos para liquidar"
            description="Registra gastos indicando quién pagó y entre quiénes se dividen para ver cuánto le corresponde a cada persona."
          />
        ) : (
          <>
            {transfers.length > 0 ? (
              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Pagos sugeridos para quedar a mano
                </Typography>
                {transfers.map((t, idx) => (
                  <Box
                    key={`${t.fromUserId}-${t.toUserId}-${idx}`}
                    sx={{
                      px: 2,
                      py: 1.25,
                      borderRadius: 2.5,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "background.default",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{ alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {labelDe(t.fromUserId)}
                        </Typography>
                        <ArrowForwardRoundedIcon fontSize="small" color="action" />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {labelDe(t.toUserId)}
                        </Typography>
                      </Stack>
                      <AmountText cents={t.amountCents} kind="neutral" variant="subtitle1" sx={{ fontWeight: 800 }} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Alert severity="success" icon={<CheckCircleOutlineRoundedIcon fontSize="small" />}>
                ¡Todos están a mano! No hay saldos pendientes entre participantes.
              </Alert>
            )}

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Participante</TableCell>
                    <TableCell align="right">Pagó</TableCell>
                    <TableCell align="right">Le tocaba</TableCell>
                    <TableCell align="right">Resultado</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {settlement.map((row) => (
                    <TableRow key={row.userId}>
                      <TableCell sx={{ fontWeight: 600 }}>{labelDe(row.userId)}</TableCell>
                      <TableCell align="right">
                        <AmountText cents={row.gastadoCents} kind="neutral" variant="body2" />
                      </TableCell>
                      <TableCell align="right">
                        <AmountText cents={row.debiaCents} kind="neutral" variant="body2" />
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          color={row.balanceCents > 0 ? "success" : row.balanceCents < 0 ? "error" : "default"}
                          label={
                            row.balanceCents > 0
                              ? `le deben ${formatCents(row.balanceCents)}`
                              : row.balanceCents < 0
                                ? `debe ${formatCents(-row.balanceCents)}`
                                : "en cero"
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Stack>
    </Paper>
  );
}
