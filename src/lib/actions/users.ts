"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireAdmin, hashPassword } from "@/src/lib/auth";
import { accion } from "@/src/lib/avisos";

export const createUserAction = accion(async (formData) => {
  await requireAdmin();

  await db.orm.public.User.create({
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    name: String(formData.get("name") ?? "").trim(),
    passwordHash: hashPassword(String(formData.get("password") ?? "")),
    isAdmin: Boolean(formData.get("isAdmin")),
  });

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
});

export const updateUserAction = accion(async (formData) => {
  await requireAdmin();

  const id = Number(formData.get("id"));

  await db.orm.public.User.where({ id }).updateFirst({
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    name: String(formData.get("name") ?? "").trim(),
    isAdmin: Boolean(formData.get("isAdmin")),
    active: Boolean(formData.get("active")),
  });

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
});

export const changePasswordAction = accion(async (formData) => {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const password = String(formData.get("password") ?? "");

  await db.orm.public.User.where({ id }).updateFirst({
    passwordHash: hashPassword(password),
  });

  revalidatePath("/admin/usuarios");
  redirect(`/admin/usuarios/${id}?passwordChanged=1`);
});
