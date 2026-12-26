"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Button, { type ButtonProps } from "@mui/material/Button";
import MovimientoDialog, { type MovimientoFormProps } from "@/src/components/MovimientoDialog";

export default function NuevoMovimientoButton({
  proyectoId,
  dividirGastos,
  categorias,
  participantes,
  tipo = "gasto",
  abrir = false,
  ...props
}: MovimientoFormProps & ButtonProps & { tipo?: "ingreso" | "gasto"; abrir?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(abrir);

  const cerrar = () => {
    setOpen(false);
    if (abrir) router.replace(pathname);
  };

  return (
    <>
      <Button variant="contained" {...props} onClick={() => setOpen(true)} />
      {open && (
        <MovimientoDialog {...{ proyectoId, dividirGastos, categorias, participantes }} tipoInicial={tipo} onClose={cerrar} />
      )}
    </>
  );
}
