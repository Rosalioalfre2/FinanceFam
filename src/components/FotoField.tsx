"use client";

import { useState } from "react";
import Button from "@mui/material/Button";

export default function FotoField({ label = "Subir foto (opcional)" }: { label?: string }) {
  const [nombre, setNombre] = useState<string | null>(null);

  return (
    <Button component="label" variant="contained">
      {nombre ?? label}
      <input
        type="file"
        name="foto"
        accept="image/*"
        hidden
        onChange={(e) => setNombre(e.target.files?.[0]?.name ?? null)}
      />
    </Button>
  );
}
