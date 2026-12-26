import { mkdir, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { Aviso } from "@/src/lib/avisos";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 18 * 1024 * 1024; // 18MB, leave headroom under the 20MB server action body cap
const MAX_DIMENSION = 2560; // cap huge camera photos, no visible loss at normal viewing sizes

export type UploadModulo = string;

// ponytail: writes to the local filesystem under public/uploads — fine for a
// single Node server, breaks on serverless/read-only-fs hosts (e.g. Vercel).
// Swap for object storage (S3/R2/Supabase Storage) if deploying there.
export async function saveUploadedFile(file: File | null, modulo: UploadModulo): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Aviso(`Tipo de archivo no permitido: ${file.type || "desconocido"}`);
  }
  if (file.size > MAX_BYTES) {
    throw new Aviso("La foto no puede pesar más de 8MB");
  }

  const dir = join(process.cwd(), "public", "uploads", modulo);
  await mkdir(dir, { recursive: true });

  const originalBytes = Buffer.from(await file.arrayBuffer());
  const { bytes, ext } = await compressImage(originalBytes, file.type, file.name);
  const filename = `${randomUUID()}${ext}`;
  await writeFile(join(dir, filename), bytes);

  return `/uploads/${modulo}/${filename}`;
}

// GIF passes through untouched (sharp would flatten animation to a single frame).
// Everything else gets re-encoded in its own format at a quality setting that's
// visually lossless, plus a resize cap for oversized camera photos.
async function compressImage(
  bytes: Buffer,
  mimeType: string,
  originalName: string,
): Promise<{ bytes: Buffer; ext: string }> {
  if (mimeType === "image/gif") {
    return { bytes, ext: extname(originalName) || ".gif" };
  }

  const image = sharp(bytes).rotate().resize({
    width: MAX_DIMENSION,
    height: MAX_DIMENSION,
    fit: "inside",
    withoutEnlargement: true,
  });

  if (mimeType === "image/png") {
    return { bytes: await image.png({ quality: 90, compressionLevel: 9 }).toBuffer(), ext: ".png" };
  }
  if (mimeType === "image/webp") {
    return { bytes: await image.webp({ quality: 90 }).toBuffer(), ext: ".webp" };
  }
  return { bytes: await image.jpeg({ quality: 88, mozjpeg: true }).toBuffer(), ext: ".jpg" };
}
