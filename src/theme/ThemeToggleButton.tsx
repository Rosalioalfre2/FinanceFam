"use client";

import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import { useColorMode } from "./ColorModeProvider";

export default function ThemeToggleButton({ showLabel = false }: { showLabel?: boolean }) {
  const { mode, toggle } = useColorMode();
  const isDark = mode === "dark";
  const label = isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";

  if (showLabel) {
    return (
      <Button
        onClick={toggle}
        variant="outlined"
        color="inherit"
        size="small"
        fullWidth
        startIcon={isDark ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
        sx={{ justifyContent: "flex-start", borderColor: "divider", color: "text.primary" }}
      >
        {isDark ? "Modo claro" : "Modo oscuro"}
      </Button>
    );
  }

  return (
    <Tooltip title={label}>
      <IconButton
        onClick={toggle}
        color="inherit"
        aria-label={label}
        size="small"
        sx={{
          border: 1,
          borderColor: "divider",
          width: 36,
          height: 36,
        }}
      >
        {isDark ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}
