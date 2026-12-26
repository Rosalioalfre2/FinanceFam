-- Rol "aprobador" y aprobacion de gastos. Solo agrega: los movimientos existentes quedan "aprobado"
-- y ningun proyecto exige aprobacion hasta activarlo en Ajustes. La app anterior sigue funcionando.
-- Respaldar la base antes. Idempotente y en una sola transaccion.
-- Uso: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/datos/005_aprobaciones.sql && npx prisma db sign
BEGIN;

ALTER TABLE "public"."proyecto" ADD COLUMN IF NOT EXISTS "requiereAprobacion" bool DEFAULT false NOT NULL;

ALTER TABLE "public"."movimiento" ADD COLUMN IF NOT EXISTS "estado" text DEFAULT 'aprobado' NOT NULL;
ALTER TABLE "public"."movimiento" ADD COLUMN IF NOT EXISTS "creadoPorId" int4;
ALTER TABLE "public"."movimiento" ADD COLUMN IF NOT EXISTS "revisadoPorId" int4;
ALTER TABLE "public"."movimiento" ADD COLUMN IF NOT EXISTS "revisadoEn" timestamptz;

ALTER TABLE "public"."miembroProyecto" DROP CONSTRAINT IF EXISTS "miembroProyecto_rol_check_4c735a8f";
ALTER TABLE "public"."miembroProyecto" DROP CONSTRAINT IF EXISTS "miembroProyecto_rol_check_6b2f02b0";
ALTER TABLE "public"."miembroProyecto" ADD CONSTRAINT "miembroProyecto_rol_check_6b2f02b0"
  CHECK ("rol" IN ('dueno', 'aprobador', 'editor', 'lector'));

ALTER TABLE "public"."movimiento" DROP CONSTRAINT IF EXISTS "movimiento_estado_check_0234f430";
ALTER TABLE "public"."movimiento" ADD CONSTRAINT "movimiento_estado_check_0234f430"
  CHECK ("estado" IN ('por_aprobar', 'aprobado', 'rechazado'));

CREATE INDEX IF NOT EXISTS "movimiento_creadoPorId_idx_c04bb790" ON "public"."movimiento" ("creadoPorId");
CREATE INDEX IF NOT EXISTS "movimiento_revisadoPorId_idx_d2d1e3ad" ON "public"."movimiento" ("revisadoPorId");

ALTER TABLE "public"."movimiento" DROP CONSTRAINT IF EXISTS "movimiento_creadoPorId_fkey";
ALTER TABLE "public"."movimiento" ADD CONSTRAINT "movimiento_creadoPorId_fkey"
  FOREIGN KEY ("creadoPorId") REFERENCES "public"."user" ("id");
ALTER TABLE "public"."movimiento" DROP CONSTRAINT IF EXISTS "movimiento_revisadoPorId_fkey";
ALTER TABLE "public"."movimiento" ADD CONSTRAINT "movimiento_revisadoPorId_fkey"
  FOREIGN KEY ("revisadoPorId") REFERENCES "public"."user" ("id");

COMMIT;
