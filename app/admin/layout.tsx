import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/auth";
import AppShell from "@/src/components/AppShell";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/usuarios");
  if (!user.isAdmin) redirect("/");

  return (
    <AppShell user={user} section="admin">
      {children}
    </AppShell>
  );
}
