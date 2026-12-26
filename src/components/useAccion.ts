"use client";

import { useTransition } from "react";
import { toast } from "react-toastify";

/** Corre una server action con toast de exito/error. */
export function useAccion() {
  const [pendiente, startTransition] = useTransition();

  const ejecutar = (
    action: (fd: FormData) => Promise<void>,
    fd: FormData,
    { ok, error, alTerminar }: { ok: string; error: string; alTerminar?: () => void },
  ) =>
    startTransition(async () => {
      try {
        await action(fd);
        toast.success(ok);
        alTerminar?.();
      } catch {
        // En produccion Next oculta el mensaje de la action, por eso se usa texto propio.
        toast.error(error);
      }
    });

  return [pendiente, ejecutar] as const;
}

export function formData(campos: Record<string, string | number>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(campos)) fd.set(k, String(v));
  return fd;
}
