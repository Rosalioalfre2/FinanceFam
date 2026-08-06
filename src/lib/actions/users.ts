"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { requireAdmin, hashPassword } from "@/src/lib/auth";

export async function createUserAction(formData: FormData) {
  await requireAdmin();

  await db.orm.public.User.create({
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    name: String(formData.get("name") ?? "").trim(),
    passwordHash: hashPassword(String(formData.get("password") ?? "")),
    isAdmin: Boolean(formData.get("isAdmin")),
    accessTacuba: Boolean(formData.get("accessTacuba")),
    accessCasa: Boolean(formData.get("accessCasa")),
  });

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
}

export async function updateUserAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));

  await db.orm.public.User.where({ id }).update({
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    name: String(formData.get("name") ?? "").trim(),
    isAdmin: Boolean(formData.get("isAdmin")),
    accessTacuba: Boolean(formData.get("accessTacuba")),
    accessCasa: Boolean(formData.get("accessCasa")),
    active: Boolean(formData.get("active")),
  });

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
}

export async function changePasswordAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const password = String(formData.get("password") ?? "");

  await db.orm.public.User.where({ id }).update({
    passwordHash: hashPassword(password),
  });

  revalidatePath("/admin/usuarios");
  redirect(`/admin/usuarios/${id}?passwordChanged=1`);
}
