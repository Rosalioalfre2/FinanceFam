-- Copia los datos de Tacuba y Casa al modelo generico de proyectos.
-- NO borra ni modifica las tablas viejas (ingreso, gastoTacuba, compraCasa, ...).
-- Idempotente: si ya existen proyectos, no hace nada. Corre todo en una transaccion.
-- Uso: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/datos/001_tacuba_casa_a_proyectos.sql
BEGIN;

DO $$
DECLARE
  admin_id int;
  p_tacuba int;
  p_casa int;
  r record;
  nid int;
BEGIN
  IF EXISTS (SELECT 1 FROM "proyecto") THEN
    RAISE NOTICE 'Ya existen proyectos: se omite la migracion.';
    RETURN;
  END IF;

  SELECT id INTO admin_id FROM "user" ORDER BY "isAdmin" DESC, id ASC LIMIT 1;
  IF admin_id IS NULL THEN
    RAISE NOTICE 'No hay usuarios: nada que migrar.';
    RETURN;
  END IF;

  INSERT INTO "proyecto"(nombre, emoji, "usaCortes", "dividirGastos", "createdById", "updatedAt")
    VALUES ('Tacuba', '🏗️', true, false, admin_id, now()) RETURNING id INTO p_tacuba;
  INSERT INTO "proyecto"(nombre, emoji, "usaCortes", "dividirGastos", "createdById", "updatedAt")
    VALUES ('Casa', '🏠', true, true, admin_id, now()) RETURNING id INTO p_casa;

  -- Miembros: admins = dueno; usuarios con acceso al modulo = editor.
  INSERT INTO "miembroProyecto"("proyectoId", "userId", rol)
    SELECT p_tacuba, id, CASE WHEN "isAdmin" THEN 'dueno' ELSE 'editor' END
    FROM "user" WHERE "isAdmin" OR "accessTacuba";
  INSERT INTO "miembroProyecto"("proyectoId", "userId", rol)
    SELECT p_casa, id, CASE WHEN "isAdmin" THEN 'dueno' ELSE 'editor' END
    FROM "user" WHERE "isAdmin" OR "accessCasa";

  -- Categorias: mismas filas, se enlazan al proyecto segun su modulo (ids intactos).
  UPDATE "categoria" SET "proyectoId" = p_tacuba WHERE modulo = 'tacuba';
  UPDATE "categoria" SET "proyectoId" = p_casa   WHERE modulo = 'casa';

  -- Ajustes de reportes.
  UPDATE "reportSettings" SET "proyectoId" = p_tacuba WHERE modulo = 'tacuba';
  UPDATE "reportSettings" SET "proyectoId" = p_casa   WHERE modulo = 'casa';

  CREATE TEMP TABLE map_part(kind text, old_id int, new_id int) ON COMMIT DROP;
  CREATE TEMP TABLE map_corte(kind text, old_id int, new_id int) ON COMMIT DROP;

  -- Participantes (personas de Tacuba y participantes de Casa).
  FOR r IN SELECT * FROM "persona" ORDER BY id LOOP
    INSERT INTO "participante"("proyectoId", nombre, emoji, "createdAt", "updatedAt")
      VALUES (p_tacuba, r.nombre, r.emoji, r."createdAt", r."updatedAt") RETURNING id INTO nid;
    INSERT INTO map_part VALUES ('persona', r.id, nid);
  END LOOP;
  FOR r IN SELECT * FROM "participanteCasa" ORDER BY id LOOP
    INSERT INTO "participante"("proyectoId", nombre, emoji, "createdAt", "updatedAt")
      VALUES (p_casa, r.nombre, r.emoji, r."createdAt", r."updatedAt") RETURNING id INTO nid;
    INSERT INTO map_part VALUES ('casa', r.id, nid);
  END LOOP;

  -- Cortes.
  FOR r IN SELECT * FROM "corteTacuba" ORDER BY id LOOP
    INSERT INTO "corte"("proyectoId", "startDate", "endDate", "closedAt", "createdById", "createdAt", "updatedAt")
      VALUES (p_tacuba, r."startDate", r."endDate", r."closedAt", r."createdById", r."createdAt", r."updatedAt")
      RETURNING id INTO nid;
    INSERT INTO map_corte VALUES ('tacuba', r.id, nid);
  END LOOP;
  FOR r IN SELECT * FROM "corteCasa" ORDER BY id LOOP
    INSERT INTO "corte"("proyectoId", "startDate", "endDate", "closedAt", "createdById", "createdAt", "updatedAt")
      VALUES (p_casa, r."startDate", r."endDate", r."closedAt", r."createdById", r."createdAt", r."updatedAt")
      RETURNING id INTO nid;
    INSERT INTO map_corte VALUES ('casa', r.id, nid);
  END LOOP;

  -- Ingresos de Tacuba.
  INSERT INTO "movimiento"("proyectoId", tipo, "montoCents", fecha, comentario, "fotoUrl",
                           "participanteId", "corteId", "createdAt", "updatedAt")
    SELECT p_tacuba, 'ingreso', i."montoCents", i.fecha, i.comentario, i."fotoUrl",
           mp.new_id, mc.new_id, i."createdAt", i."updatedAt"
    FROM "ingreso" i
    JOIN map_part mp ON mp.kind = 'persona' AND mp.old_id = i."personaId"
    LEFT JOIN map_corte mc ON mc.kind = 'tacuba' AND mc.old_id = i."corteId"
    ORDER BY i.id;

  -- Gastos de Tacuba.
  INSERT INTO "movimiento"("proyectoId", tipo, "montoCents", fecha, comentario, "fotoUrl",
                           "categoriaId", "subcategoriaId", "corteId", "createdAt", "updatedAt")
    SELECT p_tacuba, 'gasto', g."montoCents", g.fecha, g.comentario, g."fotoUrl",
           g."categoriaId", g."subcategoriaId", mc.new_id, g."createdAt", g."updatedAt"
    FROM "gastoTacuba" g
    LEFT JOIN map_corte mc ON mc.kind = 'tacuba' AND mc.old_id = g."corteId"
    ORDER BY g.id;

  -- Compras de Casa (gasto pagado por un participante, dividido entre otros).
  CREATE TEMP TABLE map_compra(old_id int, new_id int) ON COMMIT DROP;
  FOR r IN SELECT * FROM "compraCasa" ORDER BY id LOOP
    INSERT INTO "movimiento"("proyectoId", tipo, "montoCents", fecha, descripcion, comentario, "fotoUrl",
                             "categoriaId", "subcategoriaId", "participanteId", "corteId",
                             "createdAt", "updatedAt")
      VALUES (p_casa, 'gasto', r."montoCents", r.fecha, r.descripcion, r.comentario, r."fotoUrl",
              r."categoriaId", r."subcategoriaId",
              (SELECT new_id FROM map_part WHERE kind = 'casa' AND old_id = r."compradorId"),
              (SELECT new_id FROM map_corte WHERE kind = 'casa' AND old_id = r."corteId"),
              r."createdAt", r."updatedAt")
      RETURNING id INTO nid;
    INSERT INTO map_compra VALUES (r.id, nid);
  END LOOP;

  INSERT INTO "movimientoParticipante"("movimientoId", "participanteId", "createdAt")
    SELECT mcmp.new_id, mp.new_id, x."createdAt"
    FROM "compraCasaParticipante" x
    JOIN map_compra mcmp ON mcmp.old_id = x."compraId"
    JOIN map_part mp ON mp.kind = 'casa' AND mp.old_id = x."participanteId";

  -- Verificacion: aborta (rollback) si algun conteo no cuadra.
  IF (SELECT count(*) FROM "movimiento" WHERE "proyectoId" = p_tacuba AND tipo = 'ingreso') <> (SELECT count(*) FROM "ingreso")
  OR (SELECT count(*) FROM "movimiento" WHERE "proyectoId" = p_tacuba AND tipo = 'gasto') <> (SELECT count(*) FROM "gastoTacuba")
  OR (SELECT count(*) FROM "movimiento" WHERE "proyectoId" = p_casa) <> (SELECT count(*) FROM "compraCasa")
  OR (SELECT count(*) FROM "movimientoParticipante") <> (SELECT count(*) FROM "compraCasaParticipante")
  OR (SELECT count(*) FROM "corte") <> (SELECT count(*) FROM "corteTacuba") + (SELECT count(*) FROM "corteCasa")
  OR (SELECT count(*) FROM "participante") <> (SELECT count(*) FROM "persona") + (SELECT count(*) FROM "participanteCasa")
  OR (SELECT coalesce(sum("montoCents"),0) FROM "movimiento") <>
     (SELECT coalesce(sum("montoCents"),0) FROM "ingreso") + (SELECT coalesce(sum("montoCents"),0) FROM "gastoTacuba")
     + (SELECT coalesce(sum("montoCents"),0) FROM "compraCasa")
  THEN
    RAISE EXCEPTION 'Verificacion fallida: los conteos o montos no coinciden. Rollback.';
  END IF;
END $$;

COMMIT;
