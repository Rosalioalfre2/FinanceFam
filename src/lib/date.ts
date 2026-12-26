import { Aviso } from "@/src/lib/avisos";

export function parseDateOnly(value: FormDataEntryValue | null): Date {
  const s = String(value ?? "");
  const d = new Date(s); // "YYYY-MM-DD" -> medianoche UTC (ECMA-262)
  if (Number.isNaN(d.getTime())) throw new Aviso(`Fecha invalida: "${s}"`);
  return d;
}

// fechas de solo-dia se guardan como medianoche UTC; formatear en timeZone
// local corre el dia hacia atras en timezones negativos (ej. es-CR, UTC-6).
// toISOString siempre es UTC. Salida: dd/mm/yyyy
export function formatDateOnly(value: Date | string): string {
  return new Date(value).toISOString().slice(0, 10).split("-").reverse().join("/");
}
