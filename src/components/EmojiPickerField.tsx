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
        variant="contained"
        size={size}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ minWidth: size === "small" ? 56 : 64, fontSize: size === "small" ? "1.1rem" : "1.3rem", px: 1 }}
      >
        {value || "🏷️"}
      </Button>
      <input type="hidden" name={name} value={value} />

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ p: 1.5, maxWidth: 260 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
            {label}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, maxWidth: 240 }}>
            {EMOJIS.map((e) => (
              <Button
                key={e}
                onClick={() => {
                  setValue(e);
                  setAnchorEl(null);
                }}
                sx={{ minWidth: 36, width: 36, height: 36, fontSize: "1.2rem", p: 0 }}
              >
                {e}
              </Button>
            ))}
          </Box>
          <TextField
            value={value}
            onChange={(e) => setValue(e.target.value)}
            size="small"
            fullWidth
            label="o escribe uno"
            sx={{ mt: 1 }}
          />
        </Box>
      </Popover>
    </Box>
  );
}
