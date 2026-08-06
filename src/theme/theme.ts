import { createTheme, type PaletteMode } from "@mui/material/styles";

export function buildTheme(mode: PaletteMode) {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: { main: isDark ? "#3987e5" : "#2a78d6" },
      secondary: { main: isDark ? "#d95926" : "#eb6834" },
      background: {
        default: isDark ? "#0d0d0d" : "#f9f9f7",
        paper: isDark ? "#1a1a19" : "#fcfcfb",
      },
      text: {
        primary: isDark ? "#ffffff" : "#0b0b0b",
        secondary: isDark ? "#c3c2b7" : "#52514e",
      },
      divider: isDark ? "#2c2c2a" : "#e1e0d9",
      success: { main: isDark ? "#0ca30c" : "#0ca30c" },
      error: { main: isDark ? "#e66767" : "#d03b3b" },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiAppBar: {
        styleOverrides: {
          colorDefault: {
            backgroundColor: isDark ? "#1a1a19" : "#fcfcfb",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
    },
  });
}
