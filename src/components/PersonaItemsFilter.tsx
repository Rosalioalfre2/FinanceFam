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
import Typography from "@mui/material/Typography";
import { formatCents } from "@/src/lib/money";

type Item = {
  compraId: number;
  fecha: string;
  categoriaEmoji: string;
  descripcion: string;
  compradorLabel: string;
  shareCents: number;
};

export default function PersonaItemsFilter({
  personas,
  itemsByPersona,
  totalLabel = "Le toca en total",
  amountColumnLabel = "Le toca",
}: {
  personas: { id: number; label: string; totalCents: number }[];
  itemsByPersona: Record<number, Item[]>;
  totalLabel?: string;
  amountColumnLabel?: string;
}) {
  const [personaId, setPersonaId] = useState<number | "">(personas[0]?.id ?? "");
  const items = personaId === "" ? [] : (itemsByPersona[personaId] ?? []);
  const persona = personas.find((p) => p.id === personaId);

  return (
    <Stack spacing={2}>
      <TextField select label="Persona" value={personaId} onChange={(e) => setPersonaId(Number(e.target.value))} sx={{ maxWidth: 260 }}>
        {personas.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.label}
          </MenuItem>
        ))}
      </TextField>

      {persona && (
        <Typography variant="body2" color="text.secondary">
          {totalLabel}: {formatCents(persona.totalCents)}
        </Typography>
      )}

      <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Fecha</TableCell>
            <TableCell>Titulo</TableCell>
            <TableCell>Comprador</TableCell>
            <TableCell align="right">{amountColumnLabel}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((it) => (
            <TableRow key={it.compraId}>
              <TableCell>{formatDateOnly(it.fecha)}</TableCell>
              <TableCell>
                {it.categoriaEmoji} {it.descripcion}
              </TableCell>
              <TableCell>{it.compradorLabel}</TableCell>
              <TableCell align="right">{formatCents(it.shareCents)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </TableContainer>
    </Stack>
  );
}
