"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import HomeIcon from "@mui/icons-material/Home";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { logoutAction } from "@/src/lib/actions/auth";
import ThemeToggleButton from "@/src/theme/ThemeToggleButton";
import type { CurrentUser } from "@/src/lib/auth";

type NavItem = { label: string; href: string };

const NAV: Record<"tacuba" | "casa" | "admin", NavItem[]> = {
  tacuba: [
    { label: "Panel", href: "/tacuba" },
    { label: "Ingresos", href: "/tacuba/ingresos" },
    { label: "Gastos", href: "/tacuba/gastos" },
    { label: "Personas", href: "/tacuba/personas" },
    { label: "Categorias", href: "/tacuba/categorias" },
    { label: "Cortes", href: "/tacuba/cortes" },
    { label: "Reportes", href: "/tacuba/reportes" },
  ],
  casa: [
    { label: "Panel", href: "/casa" },
    { label: "Compras", href: "/casa/compras" },
    { label: "Participantes", href: "/casa/participantes" },
    { label: "Categorias", href: "/casa/categorias" },
    { label: "Cortes", href: "/casa/cortes" },
    { label: "Reportes", href: "/casa/reportes" },
  ],
  admin: [{ label: "Usuarios", href: "/admin/usuarios" }],
};

function currentTab(pathname: string, items: NavItem[]): string | false {
  const matches = items.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (matches.length === 0) return false;
  return matches.reduce((best, item) => (item.href.length > best.href.length ? item : best)).href;
}

export default function AppShell({
  user,
  active,
  children,
}: {
  user: CurrentUser;
  active: "tacuba" | "casa" | "admin" | "home";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const items = active === "home" ? [] : NAV[active];
  const tabValue = currentTab(pathname, items);

  const accessLabel = [user.accessTacuba && "Tacuba", user.accessCasa && "Casa"].filter(Boolean).join(" + ") || "sin acceso";

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography component={Link} href="/" variant="h6" sx={{ fontWeight: 700, mr: 2, color: "inherit", textDecoration: "none" }}>
            FinanceFam
          </Typography>

          {user.accessTacuba && (
            <Button
              component={Link}
              href="/tacuba"
              variant={active === "tacuba" ? "contained" : "text"}
              size="small"
              startIcon={<HomeIcon fontSize="small" />}
            >
              Tacuba
            </Button>
          )}
          {user.accessCasa && (
            <Button
              component={Link}
              href="/casa"
              variant={active === "casa" ? "contained" : "text"}
              size="small"
              startIcon={<ShoppingBasketIcon fontSize="small" />}
            >
              Casa
            </Button>
          )}
          {user.isAdmin && (
            <Button
              component={Link}
              href="/admin/usuarios"
              variant={active === "admin" ? "contained" : "text"}
              size="small"
              color="secondary"
              startIcon={<AdminPanelSettingsIcon fontSize="small" />}
            >
              Cuentas
            </Button>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Chip label={`${user.name} · ${accessLabel}`} size="small" />
            <ThemeToggleButton />
            <form action={logoutAction}>
              <Button type="submit" size="small">
                Salir
              </Button>
            </form>
          </Stack>
        </Toolbar>

        {items.length > 0 && (
          <Tabs
            value={tabValue}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{ minHeight: 40, borderTop: 1, borderColor: "divider" }}
          >
            {items.map((item) => (
              <Tab
                key={item.href}
                value={item.href}
                label={item.label}
                component={Link}
                href={item.href}
                sx={{ minHeight: 40, py: 0 }}
              />
            ))}
          </Tabs>
        )}
      </AppBar>

      <Container maxWidth="lg" sx={{ flex: 1, py: 3 }}>
        {children}
      </Container>
    </Box>
  );
}
