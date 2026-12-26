"use client";

import { useTransition } from "react";
import { toast } from "react-toastify";
import type { Resultado } from "@/src/lib/avisos";

export type Accion = (formData: FormData) => Promise<Resultado>;

/** Corre una server action con toast de exito/error. */
export function useAccion() {
  const [pendiente, startTransition] = useTransition();

  const ejecutar = (
    action: Accion,
    fd: FormData,
    { ok, error, alTerminar }: { ok: string; error: string; alTerminar?: () => void },
  ) =>
    startTransition(async () => {
      try {
        const r = await action(fd);
        if (r?.error) return void toast.error(r.error);
        toast.success(ok);
        alTerminar?.();
      } catch (e) {
        // Un redirect() de la action llega como excepcion: es exito y Next debe recibirla.
        if ((e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")) {
          toast.success(ok);
          throw e;
        }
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
