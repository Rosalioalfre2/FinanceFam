import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { PaletteMode } from "@mui/material/styles";
import EmotionRegistry from "@/src/theme/EmotionRegistry";
import ColorModeProvider from "@/src/theme/ColorModeProvider";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinanceFam",
  description: "Cuentas compartidas de la familia",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const initialMode: PaletteMode = cookieStore.get("color-mode")?.value === "dark" ? "dark" : "light";

  return (
    <html lang="es" data-theme={initialMode}>
      <body>
        <EmotionRegistry>
          <ColorModeProvider initialMode={initialMode}>{children}</ColorModeProvider>
        </EmotionRegistry>
      </body>
    </html>
  );
}
