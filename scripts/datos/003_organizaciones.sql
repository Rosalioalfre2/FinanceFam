-- Organizaciones: crea las tablas y mueve los datos existentes a "Familia".
-- Respaldar la base antes. Idempotente y en una sola transaccion.
-- Uso: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/datos/003_organizaciones.sql && npx prisma db update
BEGIN;

CREATE TABLE IF NOT EXISTS "public"."organizacion" (
  "createdAt" timestamptz DEFAULT (now()) NOT NULL,
  "id" SERIAL NOT NULL,
  "nombre" text NOT NULL,
  "updatedAt" timestamptz NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."miembroOrganizacion" (
  "createdAt" timestamptz DEFAULT (now()) NOT NULL,
  "id" SERIAL NOT NULL,
  "organizacionId" int4 NOT NULL,
  "rol" text NOT NULL,
  "userId" int4 NOT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "miembroOrganizacion_rol_check_83f642e4" CHECK ("rol" IN ('admin', 'miembro')),
  CONSTRAINT "miembroOrganizacion_organizacionId_userId_key" UNIQUE ("organizacionId", "userId"),
  CONSTRAINT "miembroOrganizacion_organizacionId_fkey" FOREIGN KEY ("organizacionId")
    REFERENCES "public"."organizacion" ("id") ON DELETE CASCADE,
  CONSTRAINT "miembroOrganizacion_userId_fkey" FOREIGN KEY ("userId")
    REFERENCES "public"."user" ("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "miembroOrganizacion_organizacionId_idx_d7f54012" ON "public"."miembroOrganizacion" ("organizacionId");
CREATE INDEX IF NOT EXISTS "miembroOrganizacion_userId_idx_a489d58a" ON "public"."miembroOrganizacion" ("userId");

ALTER TABLE "public"."proyecto" ADD COLUMN IF NOT EXISTS "organizacionId" int4;

-- Solo en la primera ejecucion: hay usuarios y todavia no hay organizaciones.
INSERT INTO "public"."organizacion" ("nombre", "updatedAt")
SELECT 'Familia', now()
WHERE EXISTS (SELECT 1 FROM "public"."user")
  AND NOT EXISTS (SELECT 1 FROM "public"."organizacion");

INSERT INTO "public"."miembroOrganizacion" ("organizacionId", "userId", "rol")
SELECT o."id", u."id", CASE WHEN u."isAdmin" THEN 'admin' ELSE 'miembro' END
FROM "public"."user" u
CROSS JOIN (SELECT min("id") AS "id" FROM "public"."organizacion") o
WHERE NOT EXISTS (SELECT 1 FROM "public"."miembroOrganizacion")
  AND o."id" IS NOT NULL;

UPDATE "public"."proyecto" SET "organizacionId" = (SELECT min("id") FROM "public"."organizacion")
WHERE "organizacionId" IS NULL;

ALTER TABLE "public"."proyecto" ALTER COLUMN "organizacionId" SET NOT NULL;
CREATE INDEX IF NOT EXISTS "proyecto_organizacionId_idx_d7f54012" ON "public"."proyecto" ("organizacionId");
ALTER TABLE "public"."proyecto" DROP CONSTRAINT IF EXISTS "proyecto_organizacionId_fkey";
ALTER TABLE "public"."proyecto" ADD CONSTRAINT "proyecto_organizacionId_fkey"
  FOREIGN KEY ("organizacionId") REFERENCES "public"."organizacion" ("id");

COMMIT;
