-- Deja una base que aun tiene las tablas viejas lista para Prisma 8, sin borrar nada.
-- Correr despues de 003 y luego: npx prisma db sign
BEGIN;
-- La app ya no escribe "modulo": sin esto no se pueden crear categorias.
ALTER TABLE "public"."categoria" ALTER COLUMN "modulo" DROP NOT NULL;
-- El contrato exige proyectoId y nombre unico por proyecto (todas las filas ya lo cumplen; si no, aborta).
ALTER TABLE "public"."categoria" ALTER COLUMN "proyectoId" SET NOT NULL;
ALTER TABLE "public"."reportSettings" ALTER COLUMN "proyectoId" SET NOT NULL;
ALTER TABLE "public"."categoria" ADD CONSTRAINT "categoria_proyectoId_nombre_key" UNIQUE ("proyectoId", "nombre");
-- Prisma 8 espera estos nombres de CHECK.
ALTER TABLE "public"."miembroProyecto" RENAME CONSTRAINT "miembroProyecto_rol_check" TO "miembroProyecto_rol_check_4c735a8f";
ALTER TABLE "public"."movimiento" RENAME CONSTRAINT "movimiento_tipo_check" TO "movimiento_tipo_check_328e6685";
ALTER TABLE "public"."reportSettings" RENAME CONSTRAINT "reportSettings_periodo_check" TO "reportSettings_periodo_check_a8ed5e67";
COMMIT;
