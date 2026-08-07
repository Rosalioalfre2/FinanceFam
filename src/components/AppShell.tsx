"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Drawer from "@mui/material/Drawer";
import Divider from "@mui/material/Divider";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const accessLabel = [user.accessTacuba && "Tacuba", user.accessCasa && "Casa"].filter(Boolean).join(" + ") || "sin acceso";

  const inactiveSx = { bgcolor: "action.selected", color: "text.primary", "&:hover": { bgcolor: "action.hover" } };

  const sectionButtons = (
    <>
      {user.accessTacuba && (
        <Button
          component={Link}
          href="/tacuba"
          variant="contained"
          color={active === "tacuba" ? "primary" : undefined}
          sx={active === "tacuba" ? undefined : inactiveSx}
          size="small"
          startIcon={<HomeIcon fontSize="small" />}
          onClick={() => setDrawerOpen(false)}
          fullWidth={isMobile}
        >
          Tacuba
        </Button>
      )}
      {user.accessCasa && (
        <Button
          component={Link}
          href="/casa"
          variant="contained"
          color={active === "casa" ? "primary" : undefined}
          sx={active === "casa" ? undefined : inactiveSx}
          size="small"
          startIcon={<ShoppingBasketIcon fontSize="small" />}
          onClick={() => setDrawerOpen(false)}
          fullWidth={isMobile}
        >
          Casa
        </Button>
      )}
      {user.isAdmin && (
        <Button
          component={Link}
          href="/admin/usuarios"
          variant="contained"
          color={active === "admin" ? "secondary" : undefined}
          sx={active === "admin" ? undefined : inactiveSx}
          size="small"
          startIcon={<AdminPanelSettingsIcon fontSize="small" />}
          onClick={() => setDrawerOpen(false)}
          fullWidth={isMobile}
        >
          Cuentas
        </Button>
      )}
    </>
  );

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography component={Link} href="/" variant="h6" sx={{ fontWeight: 700, mr: 2, color: "inherit", textDecoration: "none" }}>
            FinanceFam
          </Typography>

          {isMobile ? (
            <>
              <Box sx={{ flexGrow: 1 }} />
              <IconButton aria-label="abrir menu" onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
              </IconButton>
              <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <Stack spacing={1} sx={{ width: 240, p: 2 }}>
                  <Stack spacing={1.5}>{sectionButtons}</Stack>
                  <Divider />
                  <Chip label={`${user.name} · ${accessLabel}`} size="small" sx={{ alignSelf: "flex-start" }} />
                  <ThemeToggleButton />
                  <form action={logoutAction}>
                    <Button type="submit" size="small" variant="contained" fullWidth>
                      Salir
                    </Button>
                  </form>
                </Stack>
              </Drawer>
            </>
          ) : (
            <>
              <Stack direction="row" spacing={1.5}>
                {sectionButtons}
              </Stack>

              <Box sx={{ flexGrow: 1 }} />

              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Chip label={`${user.name} · ${accessLabel}`} size="small" />
                <ThemeToggleButton />
                <form action={logoutAction}>
                  <Button type="submit" size="small" variant="contained">
                    Salir
                  </Button>
                </form>
              </Stack>
            </>
          )}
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

      <Container maxWidth={false} sx={{ flex: 1, py: 3, width: "90%" }}>
        {children}
      </Container>
    </Box>
  );
}
