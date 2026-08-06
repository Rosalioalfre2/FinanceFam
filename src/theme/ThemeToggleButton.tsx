"use client";

import IconButton from "@mui/material/IconButton";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { useColorMode } from "./ColorModeProvider";

export default function ThemeToggleButton() {
  const { mode, toggle } = useColorMode();
  return (
    <IconButton onClick={toggle} color="inherit" aria-label="cambiar tema">
      {mode === "dark" ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
    </IconButton>
  );
}
