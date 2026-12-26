"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CategoriaDialog from "./CategoriaDialog";

export default function CategoriaCreateForm({ proyectoId }: { proyectoId: number }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
        Nueva categoría
      </Button>
      {open && <CategoriaDialog proyectoId={proyectoId} onClose={() => setOpen(false)} />}
    </>
  );
}
