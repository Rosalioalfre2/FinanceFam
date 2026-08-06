"use server";

import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { createSession, clearSession, verifyPassword } from "@/src/lib/auth";

export async function loginAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");

  const user = await db.orm.public.User.first((u) => u.username.eq(username));

  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    redirect(`/login?error=1&next=${encodeURIComponent(next)}`);
  }

  await createSession(user.id);
  redirect(next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
