import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

// next start no sirve archivos de public/ creados despues del build: las fotos subidas pasan por aqui.
const TIPOS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(_req: Request, { params }: { params: Promise<{ modulo: string; archivo: string }> }) {
  const { modulo, archivo } = await params;
  const tipo = TIPOS[extname(archivo).toLowerCase()];
  // sin puntos ni barras fuera de la extension: no se puede salir de uploads/
  if (!tipo || !/^[\w-]+$/.test(modulo) || !/^[\w-]+\.\w+$/.test(archivo)) return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(join(process.cwd(), "public", "uploads", modulo, archivo));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": tipo,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
