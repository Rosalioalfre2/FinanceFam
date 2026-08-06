import PublicNavbar from "@/src/components/PublicNavbar";

export default function PublicoLayout({ children }: LayoutProps<"/publico">) {
  return (
    <>
      <PublicNavbar />
      {children}
    </>
  );
}
