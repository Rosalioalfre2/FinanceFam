import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/auth";
import AppShell from "@/src/components/AppShell";

export default async function TacubaLayout({ children }: LayoutProps<"/tacuba">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/tacuba");
  if (!user.accessTacuba) redirect("/");

  return (
    <AppShell user={user} active="tacuba">
      {children}
    </AppShell>
  );
}
