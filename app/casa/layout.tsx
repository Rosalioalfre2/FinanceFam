import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/auth";
import AppShell from "@/src/components/AppShell";

export default async function CasaLayout({ children }: LayoutProps<"/casa">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/casa");
  if (!user.accessCasa) redirect("/");

  return (
    <AppShell user={user} active="casa">
      {children}
    </AppShell>
  );
}
