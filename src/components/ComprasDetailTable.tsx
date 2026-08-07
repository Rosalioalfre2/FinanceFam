"use client";

import { formatDateOnly } from "@/src/lib/date";
import { useState } from "react";
import Stack from "@mui/material/Stack";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import Button from "@mui/material/Button";
import { formatCents } from "@/src/lib/money";

type DetailRow = {
  id: number;
  fecha: string;
  categoriaEmoji: string;
  descripcion: string;
  comentario: string | null;
  compradorLabel: string;
  participantesLabel: string;
  montoCents: number;
  fotoUrl: string | null;
  shares: Record<number, number>;
};

export default function ComprasDetailTable({
  rows,
  personas,
}: {
  rows: DetailRow[];
  personas: { id: number; label: string }[];
}) {
  const [personaId, setPersonaId] = useState<number | "">("");
  const filtered = personaId === "" ? rows : rows.filter((r) => r.shares[personaId] !== undefined);
  const totalLeToca = personaId === "" ? 0 : filtered.reduce((s, r) => s + (r.shares[personaId] ?? 0), 0);

  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Filtrar por persona"
        value={personaId}
        onChange={(e) => setPersonaId(e.target.value === "" ? "" : Number(e.target.value))}
        sx={{ maxWidth: 260 }}
      >
        <MenuItem value="">Todas</MenuItem>
        {personas.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.label}
          </MenuItem>
        ))}
      </TextField>

      <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Fecha</TableCell>
            <TableCell>Titulo</TableCell>
            <TableCell>Comentario</TableCell>
            <TableCell>Comprador</TableCell>
            <TableCell>Participantes</TableCell>
            <TableCell align="right">Monto</TableCell>
            {personaId !== "" && <TableCell align="right">Le toca</TableCell>}
            <TableCell>Archivo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{formatDateOnly(r.fecha)}</TableCell>
              <TableCell>
                {r.categoriaEmoji} {r.descripcion}
              </TableCell>
              <TableCell>{r.comentario ?? "—"}</TableCell>
              <TableCell>{r.compradorLabel}</TableCell>
              <TableCell>{r.participantesLabel}</TableCell>
              <TableCell align="right">{formatCents(r.montoCents)}</TableCell>
              {personaId !== "" && <TableCell align="right">{formatCents(r.shares[personaId] ?? 0)}</TableCell>}
              <TableCell>
                {r.fotoUrl ? (
                  <Button size="small" variant="contained" href={r.fotoUrl} target="_blank" rel="noopener noreferrer">
                    Ver archivo
                  </Button>
                ) : (
                  "—"
                )}
              </TableCell>
            </TableRow>
          ))}
          {personaId !== "" && (
            <TableRow>
              <TableCell colSpan={5} align="right">
                <strong>Suma</strong>
              </TableCell>
              <TableCell />
              <TableCell align="right">
                <strong>{formatCents(totalLeToca)}</strong>
              </TableCell>
              <TableCell />
            </TableRow>
          )}
        </TableBody>
      </Table>
      </TableContainer>
    </Stack>
  );
}
