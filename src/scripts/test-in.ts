import "dotenv/config";
import { db } from "../prisma/db";

async function main() {
  const categoria = await db.orm.public.Categoria.where((c) => c.modulo.eq("casa")).first();
  const comprador = await db.orm.public.ParticipanteCasa.first();
  if (!categoria || !comprador) throw new Error("no seed data");

  const N = 150;
  for (let i = 0; i < N; i++) {
    await db.orm.public.CompraCasa.create({
      montoCents: 100,
      descripcion: `test-${i}`,
      categoriaId: categoria.id,
      compradorId: comprador.id,
      fecha: new Date(),
    });
  }

  const pendientes = await db.orm.public.CompraCasa.where((c) => c.corteId.isNull()).all();
  console.log("pendientes count:", pendientes.length);

  const corte = await db.orm.public.CorteCasa.first();
  console.log("corte:", corte?.id);

  if (pendientes.length > 0 && corte) {
    const ids = pendientes.map((p) => p.id);
    try {
      const r = await db.orm.public.CompraCasa.where((c) => c.corteId.isNull())
        .where((c) => c.id.in(ids))
        .update({ corteId: corte.id });
      console.log("update result:", r);
    } catch (e: unknown) {
      console.log("ERROR:", e);
    }
  }

  // cleanup
  await db.orm.public.CompraCasa.where((c) => c.descripcion.like("test-%")).delete();
}

main().then(() => db.close());
