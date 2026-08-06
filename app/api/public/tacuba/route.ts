import type { NextRequest } from "next/server";
import { getPublicSnapshot } from "@/src/lib/queries/tacuba";
import { rateLimit, getClientIp } from "@/src/lib/rateLimit";

const LIMIT = 30;
const WINDOW_MS = 60_000;

function parseRange(searchParams: URLSearchParams) {
  const fromRaw = searchParams.get("from");
  const toRaw = searchParams.get("to");
  const to = toRaw ? new Date(toRaw) : new Date();
  const from = fromRaw ? new Date(fromRaw) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return { from, to };
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const { ok, remaining } = rateLimit(`public-tacuba:${ip}`, LIMIT, WINDOW_MS);
  if (!ok) {
    return Response.json(
      { error: "Demasiadas solicitudes, intenta de nuevo en un minuto." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const range = parseRange(request.nextUrl.searchParams);
  if (!range) {
    return Response.json({ error: "Parametros from/to invalidos (usa YYYY-MM-DD)." }, { status: 400 });
  }

  const data = await getPublicSnapshot(range);
  return Response.json(
    { from: range.from.toISOString(), to: range.to.toISOString(), ...data },
    { headers: { "X-RateLimit-Remaining": String(remaining) } },
  );
}
