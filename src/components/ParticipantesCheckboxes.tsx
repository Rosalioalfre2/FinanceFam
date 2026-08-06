"use client";

import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import FormLabel from "@mui/material/FormLabel";

export default function ParticipantesCheckboxes({
  participantes,
  defaultSelectedIds,
}: {
  participantes: { id: number; nombre: string; emoji: string }[];
  defaultSelectedIds?: number[];
}) {
  return (
    <div>
      <FormLabel component="legend">Participantes (entre quienes se divide)</FormLabel>
      <FormGroup>
        {participantes.map((p) => (
          <FormControlLabel
            key={p.id}
            control={
              <Checkbox
                name="participantes"
                value={p.id}
                defaultChecked={defaultSelectedIds ? defaultSelectedIds.includes(p.id) : true}
              />
            }
            label={`${p.emoji} ${p.nombre}`}
          />
        ))}
      </FormGroup>
    </div>
  );
}
