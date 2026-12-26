"use client";

import Button from "@mui/material/Button";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import { toast } from "react-toastify";

export default function CopiarEnlaceButton({ path }: { path: string }) {
  return (
    <Button
      variant="outlined"
      startIcon={<LinkRoundedIcon />}
      onClick={async () => {
        const url = `${window.location.origin}${path}`;
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Enlace copiado. Cualquiera que lo tenga puede ver este corte.");
        } catch {
          // sin HTTPS no hay portapapeles
          window.prompt("Copia el enlace público:", url);
        }
      }}
    >
      Copiar enlace público
    </Button>
  );
}
