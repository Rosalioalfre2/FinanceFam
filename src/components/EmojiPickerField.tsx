"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Popover from "@mui/material/Popover";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

const EMOJIS = [
  "🏷️", "🛒", "🍲", "🍞", "🥦", "🍗", "🥗", "☕", "🧃", "🍽️",
  "💊", "🏥", "🩺", "💉", "🦷",
  "🚌", "🚗", "⛽", "🅿️",
  "🏠", "🧹", "🧽", "🧺", "🛁", "🔌", "💡", "🪑", "🛠️",
  "📚", "🎒", "✏️", "🎓",
  "👕", "👟", "🧴", "🎁",
  "📱", "💻", "📺", "🎮",
  "🐶", "🐱", "🐾",
  "✈️", "🏖️", "🎉", "🎂", "⚽", "🎬",
  "💵", "💰", "🧾", "📅",
];

export default function EmojiPickerField({
  name,
  label,
  defaultValue = "🏷️",
  size = "medium",
}: {
  name: string;
  label: string;
  defaultValue?: string;
  size?: "small" | "medium";
}) {
  const [value, setValue] = useState(defaultValue);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  return (
    <Box sx={{ display: "flex", alignItems: "flex-start" }}>
      <Button
        variant="outlined"
        color="inherit"
        size={size}
        aria-label={label}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          minWidth: size === "small" ? 48 : 56,
          height: size === "small" ? 40 : 56,
          fontSize: size === "small" ? "1.15rem" : "1.35rem",
          px: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        {value || "🏷️"}
      </Button>
      <input type="hidden" name={name} value={value} />

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <Box sx={{ p: 2, width: 280 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1, fontWeight: 600 }}>
            {label}
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 0.5 }}>
            {EMOJIS.map((e) => {
              const selected = value === e;
              return (
                <Button
                  key={e}
                  onClick={() => {
                    setValue(e);
                    setAnchorEl(null);
                  }}
                  sx={{
                    minWidth: 0,
                    height: 38,
                    fontSize: "1.2rem",
                    p: 0,
                    borderRadius: 2,
                    bgcolor: selected ? "action.selected" : "transparent",
                    border: selected ? 1 : 0,
                    borderColor: "primary.main",
                  }}
                >
                  {e}
                </Button>
              );
            })}
          </Box>
          <TextField
            value={value}
            onChange={(e) => setValue(e.target.value)}
            size="small"
            fullWidth
            label="O escribe uno"
            sx={{ mt: 1.5 }}
          />
        </Box>
      </Popover>
    </Box>
  );
}
