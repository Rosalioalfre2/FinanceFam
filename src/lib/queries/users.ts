import { db } from "@/src/prisma/db";

export async function listUsers() {
  return db.orm.public.User.orderBy((u) => u.name.asc()).all();
}

export async function getUser(id: number) {
  return db.orm.public.User.first({ id });
}
