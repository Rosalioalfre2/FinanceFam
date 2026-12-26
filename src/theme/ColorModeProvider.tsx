"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { PaletteMode } from "@mui/material/styles";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { esES } from "@mui/x-date-pickers/locales";
import { ToastContainer } from "react-toastify";
import "dayjs/locale/es";
import { buildTheme } from "./theme";

const ColorModeContext = createContext<{ mode: PaletteMode; toggle: () => void }>({
  mode: "light",
  toggle: () => {},
});

export function useColorMode() {
  return useContext(ColorModeContext);
}

export default function ColorModeProvider({
  initialMode,
  children,
}: {
  initialMode: PaletteMode;
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<PaletteMode>(initialMode);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    // Stale SSR-flushed CssBaseline styles from a prior render can outlive client-side
    // mode toggles and win the cascade tie against the freshly injected Global styles,
    // leaving body's background/text stuck on the mode it first rendered in. Setting it
    // imperatively here always reflects the current mode regardless of stylesheet order.
    const palette = buildTheme(mode).palette;
    document.body.style.backgroundColor = palette.background.default;
    document.body.style.color = palette.text.primary;
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      toggle: () => {
        setMode((prev) => {
          const next = prev === "light" ? "dark" : "light";
          document.cookie = `color-mode=${next}; path=/; max-age=31536000; samesite=lax`;
          return next;
        });
      },
    }),
    [mode],
  );

  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline key={mode} enableColorScheme />
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale="es"
          localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}
        >
          {children}
        </LocalizationProvider>
        <ToastContainer position="bottom-right" theme={mode} autoClose={3500} />
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}
