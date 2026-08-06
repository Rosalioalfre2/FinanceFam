"use client";

import type { ComponentProps } from "react";

export default function ConfirmForm({
  confirmMessage = "¿Eliminar? Esta accion no se puede deshacer.",
  onSubmit,
  ...props
}: ComponentProps<"form"> & { confirmMessage?: string }) {
  return (
    <form
      {...props}
      onSubmit={(e) => {
        if (!confirm(confirmMessage)) {
          e.preventDefault();
          return;
        }
        onSubmit?.(e);
      }}
    />
  );
}
