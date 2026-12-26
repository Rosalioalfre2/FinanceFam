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
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { logoutAction } from "@/src/lib/actions/auth";
import ThemeToggleButton from "@/src/theme/ThemeToggleButton";
import type { CurrentUser } from "@/src/lib/auth";
import type { Rol } from "@/src/lib/proyectos";

type NavItem = { label: string; href: string };

export type AppShellProyecto = {
  id: number;
  nombre: string;
  emoji: string;
  usaCortes: boolean;
  dividirGastos: boolean;
};

const ROL_LABEL: Record<Rol, string> = {
  dueno: "Dueño",
  aprobador: "Aprobador",
  editor: "Editor",
  lector: "Solo lectura",
};

function proyectoNavItems(proyecto: AppShellProyecto, rol?: Rol): NavItem[] {
  const base = `/proyectos/${proyecto.id}`;
  const items: NavItem[] = [
    { label: "Resumen", href: base },
    { label: "Movimientos", href: `${base}/movimientos` },
    { label: "Categorías", href: `${base}/categorias` },
    { label: "Participantes", href: `${base}/participantes` },
  ];
  if (proyecto.usaCortes) {
    items.push({ label: "Cortes", href: `${base}/cortes` });
  }
  items.push(
    { label: "Reportes", href: `${base}/reportes` },
    { label: "Miembros", href: `${base}/miembros` },
  );
  if (rol === "dueno") {
    items.push({ label: "Ajustes", href: `${base}/ajustes` });
  }
  return items;
}

const ADMIN_NAV: NavItem[] = [
  { label: "Organizaciones", href: "/admin/organizaciones" },
  { label: "Usuarios", href: "/admin/usuarios" },
];

function currentTab(pathname: string, items: NavItem[]): string | false {
  const matches = items.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (matches.length === 0) return false;
  return matches.reduce((best, item) => (item.href.length > best.href.length ? item : best)).href;
}

export default function AppShell({
  user,
  proyecto,
  rol,
  section,
  children,
}: {
  user: CurrentUser;
  proyecto?: AppShellProyecto;
  rol?: Rol;
  section?: "home" | "admin" | "proyecto";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const resolvedSection = section ?? (proyecto ? "proyecto" : pathname.startsWith("/admin") ? "admin" : "home");
  const items = proyecto ? proyectoNavItems(proyecto, rol) : resolvedSection === "admin" ? ADMIN_NAV : [];
  const tabValue = currentTab(pathname, items);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const inactiveSx = {
    color: "text.secondary",
    bgcolor: "transparent",
    "&:hover": {
      bgcolor: "action.hover",
      color: "text.primary",
    },
  };

  const navButtons = (
    <>
      <Button
        component={Link}
        href="/"
        variant={resolvedSection === "home" ? "contained" : "text"}
        color={resolvedSection === "home" ? "primary" : "inherit"}
        sx={[
          { justifyContent: isMobile ? "flex-start" : "center" },
          ...(resolvedSection === "home" ? [] : [inactiveSx]),
        ]}
        size="small"
        startIcon={<HomeRoundedIcon fontSize="small" />}
        onClick={() => setDrawerOpen(false)}
        fullWidth={isMobile}
      >
        Inicio
      </Button>

      {user.isAdmin && (
        <Button
          component={Link}
          href="/admin/usuarios"
          variant={resolvedSection === "admin" ? "contained" : "text"}
          color={resolvedSection === "admin" ? "primary" : "inherit"}
          sx={[
            { justifyContent: isMobile ? "flex-start" : "center" },
            ...(resolvedSection === "admin" ? [] : [inactiveSx]),
          ]}
          size="small"
          startIcon={<AdminPanelSettingsRoundedIcon fontSize="small" />}
          onClick={() => setDrawerOpen(false)}
          fullWidth={isMobile}
        >
          Admin
        </Button>
      )}
    </>
  );

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
      <AppBar position="sticky" color="default" elevation={0}>
        <Container maxWidth="xl" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar disableGutters sx={{ gap: 1.5, minHeight: { xs: 60, sm: 64 } }}>
            <Box
              component={Link}
              href="/"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1.25,
                textDecoration: "none",
                color: "text.primary",
                mr: { md: 2 },
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2.5,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <AccountBalanceWalletRoundedIcon sx={{ fontSize: 19 }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "-0.03em" }}>
                FinanceFam
              </Typography>
            </Box>

            {isMobile ? (
              <>
                <Box sx={{ flexGrow: 1 }} />
                <ThemeToggleButton />
                <IconButton
                  aria-label="Abrir menú"
                  onClick={() => setDrawerOpen(true)}
                  sx={{ border: 1, borderColor: "divider", width: 36, height: 36 }}
                >
                  <MenuRoundedIcon fontSize="small" />
                </IconButton>
                <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                  <Stack sx={{ width: 280, height: "100%", p: 2.5 }} spacing={2}>
                    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                          {user.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          @{user.username}
                          {user.isAdmin ? " · Admin" : ""}
                        </Typography>
                      </Box>
                      <IconButton aria-label="Cerrar menú" size="small" onClick={() => setDrawerOpen(false)}>
                        <CloseRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>

                    <Divider />

                    <Stack spacing={1}>{navButtons}</Stack>

                    {proyecto && (
                      <>
                        <Divider />
                        <Box>
                          <Typography variant="overline" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                            Proyecto actual
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.5 }}>
                            <Box component="span" sx={{ fontSize: "1.1rem", lineHeight: 1 }}>
                              {proyecto.emoji}
                            </Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                              {proyecto.nombre}
                            </Typography>
                          </Stack>
                          {rol && (
                            <Chip
                              label={ROL_LABEL[rol]}
                              size="small"
                              variant="outlined"
                              sx={{ mt: 0.75, borderColor: "divider" }}
                            />
                          )}
                        </Box>
                      </>
                    )}

                    <Box sx={{ flexGrow: 1 }} />

                    <Divider />

                    <Stack spacing={1.25}>
                      <ThemeToggleButton showLabel />
                      <form action={logoutAction}>
                        <Button
                          type="submit"
                          size="small"
                          variant="outlined"
                          color="error"
                          fullWidth
                          startIcon={<LogoutRoundedIcon fontSize="small" />}
                          sx={{ justifyContent: "flex-start" }}
                        >
                          Cerrar sesión
                        </Button>
                      </form>
                    </Stack>
                  </Stack>
                </Drawer>
              </>
            ) : (
              <>
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{
                    p: 0.5,
                    borderRadius: 3,
                    bgcolor: "action.hover",
                  }}
                >
                  {navButtons}
                </Stack>

                <Box sx={{ flexGrow: 1 }} />

                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                  <Chip
                    label={user.isAdmin ? `${user.name} · Admin` : user.name}
                    size="small"
                    variant="outlined"
                    sx={{ borderColor: "divider", color: "text.secondary", fontWeight: 500 }}
                  />
                  <ThemeToggleButton />
                  <form action={logoutAction}>
                    <Button
                      type="submit"
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<LogoutRoundedIcon fontSize="small" />}
                      sx={{ color: "text.secondary", borderColor: "divider" }}
                    >
                      Salir
                    </Button>
                  </form>
                </Stack>
              </>
            )}
          </Toolbar>
        </Container>

        {items.length > 0 && (
          <Box sx={{ borderTop: 1, borderColor: "divider" }}>
            <Container maxWidth="xl" disableGutters sx={{ px: { xs: 1, sm: 3 } }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                sx={{ alignItems: { xs: "stretch", md: "center" }, gap: { xs: 0, md: 2 } }}
              >
                {proyecto && (
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: "center",
                      px: { xs: 1.5, md: 0 },
                      pt: { xs: 1, md: 0 },
                      pb: { xs: 0.25, md: 0 },
                      flexShrink: 0,
                    }}
                  >
                    <Box component="span" sx={{ fontSize: "1.15rem", lineHeight: 1 }}>
                      {proyecto.emoji}
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                      {proyecto.nombre}
                    </Typography>
                    {rol && (
                      <Chip
                        label={ROL_LABEL[rol]}
                        size="small"
                        color={rol === "dueno" ? "primary" : "default"}
                        variant="outlined"
                        sx={{ height: 22, fontSize: "0.72rem" }}
                      />
                    )}
                  </Stack>
                )}
                <Tabs
                  value={tabValue}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                  sx={{ minHeight: 44, flex: 1 }}
                >
                  {items.map((item) => (
                    <Tab
                      key={item.href}
                      value={item.href}
                      label={item.label}
                      component={Link}
                      href={item.href}
                    />
                  ))}
                </Tabs>
              </Stack>
            </Container>
          </Box>
        )}
      </AppBar>

      <Container
        component="main"
        maxWidth="xl"
        sx={{
          flex: 1,
          py: { xs: 2, sm: 2.5 },
          px: { xs: 2, sm: 3 },
        }}
      >
        {children}
      </Container>
    </Box>
  );
}
