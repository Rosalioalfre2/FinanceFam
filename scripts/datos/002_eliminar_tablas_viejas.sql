-- FASE 2 (IRREVERSIBLE): elimina las tablas viejas de Tacuba y Casa en orden de dependencia.
-- Requisito: haber corrido 001_tacuba_casa_a_proyectos.sql y tener un respaldo (pg_dump).
-- Se niega a correr si los datos viejos no estan copiados al modelo de proyectos.
-- Despues de este script corre: npx prisma-next db update --db "$DATABASE_URL" -y
BEGIN;

DO $$
BEGIN
  IF to_regclass('public."compraCasa"') IS NULL THEN
    RAISE NOTICE 'Tablas viejas ya eliminadas.';
    RETURN;
  END IF;
  IF (SELECT count(*) FROM "movimiento") <
       (SELECT count(*) FROM "ingreso") + (SELECT count(*) FROM "gastoTacuba") + (SELECT count(*) FROM "compraCasa")
  OR (SELECT count(*) FROM "corte") < (SELECT count(*) FROM "corteTacuba") + (SELECT count(*) FROM "corteCasa")
  OR (SELECT count(*) FROM "participante") < (SELECT count(*) FROM "persona") + (SELECT count(*) FROM "participanteCasa")
  THEN
    RAISE EXCEPTION 'Los datos viejos no estan copiados a proyectos. Corre 001 primero. Abortado.';
  END IF;
  DROP TABLE "compraCasaParticipante", "compraCasa", "gastoTacuba", "ingreso",
             "corteCasa", "corteTacuba", "participanteCasa", "persona";
END $$;

COMMIT;
