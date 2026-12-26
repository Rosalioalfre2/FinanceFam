"use client";

import { useRef, useState, type ComponentProps } from "react";
import ConfirmDialog from "@/src/components/ConfirmDialog";

export default function ConfirmForm({
  confirmMessage = "¿Eliminar? Esta acción no se puede deshacer.",
  ...props
}: ComponentProps<"form"> & { confirmMessage?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const confirmado = useRef(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <form
        {...props}
        ref={ref}
        onSubmit={(e) => {
          if (confirmado.current) {
            confirmado.current = false;
            return;
          }
          e.preventDefault();
          setOpen(true);
        }}
      />
      <ConfirmDialog
        open={open}
        message={confirmMessage}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          confirmado.current = true;
          ref.current?.requestSubmit();
        }}
      />
    </>
  );
}
