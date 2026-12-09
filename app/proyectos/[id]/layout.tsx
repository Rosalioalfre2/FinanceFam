import { requireProyecto } from "@/src/lib/proyectos";
import AppShell from "@/src/components/AppShell";

export default async function ProyectoLayout({
  params,
  children,
}: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  const { id } = await params;
  const { user, proyecto, rol } = await requireProyecto(Number(id));

  return (
    <AppShell
      user={user}
      proyecto={{
        id: proyecto.id,
        nombre: proyecto.nombre,
        emoji: proyecto.emoji,
        usaCortes: proyecto.usaCortes,
        dividirGastos: proyecto.dividirGastos,
      }}
      rol={rol}
      section="proyecto"
    >
      {children}
    </AppShell>
  );
}
