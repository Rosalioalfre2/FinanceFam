"use client";

import { useState } from "react";
import Button from "@mui/material/Button";

export default function CopyPublicLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      variant="contained"
      sx={{ width: { xs: "100%", sm: "auto" } }}
      onClick={async () => {
        const url = `${window.location.origin}${path}`;
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? "Enlace copiado" : "Obtener enlace publico"}
    </Button>
  );
}
