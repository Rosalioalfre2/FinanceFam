import { Aviso } from "@/src/lib/avisos";

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function inputToCents(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "0").replace(",", "."));
  if (!Number.isFinite(n)) throw new Aviso("Monto invalido");
  return Math.round(n * 100);
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
