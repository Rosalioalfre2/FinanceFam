"use client";

import { useRef, useState, type ComponentRef } from "react";
import AccionForm, { type AccionFormProps } from "@/src/components/AccionForm";
import ConfirmDialog from "@/src/components/ConfirmDialog";

export default function ConfirmForm({
  confirmMessage = "¿Eliminar? Esta acción no se puede deshacer.",
  ...props
}: AccionFormProps & { confirmMessage?: string }) {
  const ref = useRef<ComponentRef<"form">>(null);
  const confirmado = useRef(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <AccionForm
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
