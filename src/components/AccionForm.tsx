"use client";

import type { ComponentProps } from "react";
import { useAccion, type Accion } from "@/src/components/useAccion";

export type AccionFormProps = Omit<ComponentProps<"form">, "action"> & {
  action: Accion;
  ok?: string;
};

/** Formulario de server action con avisos. Conserva lo escrito si falla. */
export default function AccionForm({ action, ok = "Cambios guardados", onSubmit, ...props }: AccionFormProps) {
  const [pendiente, ejecutar] = useAccion();
  return (
    <form
      {...props}
      aria-busy={pendiente}
      onSubmit={(e) => {
        onSubmit?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        if (pendiente) return;
        const form = e.currentTarget;
        ejecutar(action, new FormData(form), {
          ok,
          error: "Algo salió mal. Vuelve a intentarlo.",
          alTerminar: () => form.reset(),
        });
      }}
    />
  );
}
