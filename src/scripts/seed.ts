import "dotenv/config";
import { db } from "../prisma/db.ts";
import { hashPassword } from "../lib/password.ts";

const USERS: Array<{ username: string; name: string; isAdmin: boolean; accessTacuba: boolean; accessCasa: boolean; password: string }> = [
  { username: "padre", name: "Padre", isAdmin: false, accessTacuba: true, accessCasa: false, password: "cambiar123" },
  { username: "hijo", name: "Hijo", isAdmin: true, accessTacuba: true, accessCasa: true, password: "cambiar123" },
];

async function main() {
  for (const u of USERS) {
    const existing = await db.orm.public.User.first((f) => f.username.eq(u.username));
    if (existing) {
      await db.orm.public.User.where({ id: existing.id }).update({
        isAdmin: u.isAdmin,
        accessTacuba: u.accessTacuba,
        accessCasa: u.accessCasa,
      });
      console.log(`actualizado: ${u.username}`);
      continue;
    }
    await db.orm.public.User.create({
      username: u.username,
      name: u.name,
      isAdmin: u.isAdmin,
      accessTacuba: u.accessTacuba,
      accessCasa: u.accessCasa,
      passwordHash: hashPassword(u.password),
    });
    const acceso = [u.accessTacuba && "tacuba", u.accessCasa && "casa"].filter(Boolean).join("+");
    console.log(`creado: ${u.username} (${acceso}) — password inicial: ${u.password}`);
  }

  const usernames = new Set(USERS.map((u) => u.username));
  const allUsers = await db.orm.public.User.all();
  for (const u of allUsers) {
    if (usernames.has(u.username)) continue;
    await db.orm.public.User.where({ id: u.id }).delete();
    console.log(`eliminado: ${u.username}`);
  }

  for (const modulo of ["tacuba", "casa"] as const) {
    const existing = await db.orm.public.ReportSettings.first((f) => f.modulo.eq(modulo));
    if (existing) continue;
    await db.orm.public.ReportSettings.create({ modulo, periodo: "mes_actual" });
    console.log(`ReportSettings creado para modulo: ${modulo}`);
  }

  console.log("Listo. Cambia las contrasenas iniciales desde la app.");
  await db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
