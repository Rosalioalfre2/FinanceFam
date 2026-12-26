import "dotenv/config";
import { db } from "../prisma/db.ts";
import { hashPassword } from "../lib/password.ts";

const USERS: Array<{ username: string; name: string; isAdmin: boolean; password: string }> = [
  { username: "padre", name: "Padre", isAdmin: false, password: "cambiar123" },
  { username: "hijo", name: "Hijo", isAdmin: true, password: "cambiar123" },
];

// Solo crea/actualiza usuarios. Ya no borra los que no estan en la lista:
// con proyectos, borrar un usuario rompe las llaves foraneas (proyectos, cortes).
async function main() {
  for (const u of USERS) {
    const existing = await db.orm.public.User.first((f) => f.username.eq(u.username));
    if (existing) {
      await db.orm.public.User.where({ id: existing.id }).updateFirst({ isAdmin: u.isAdmin });
      console.log(`actualizado: ${u.username}`);
      continue;
    }
    await db.orm.public.User.create({
      username: u.username,
      name: u.name,
      isAdmin: u.isAdmin,
      passwordHash: hashPassword(u.password),
    });
    console.log(`creado: ${u.username} — password inicial: ${u.password}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
