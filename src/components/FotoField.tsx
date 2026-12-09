"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

export default function FotoField({ label = "Subir foto (opcional)" }: { label?: string }) {
  const [nombre, setNombre] = useState<string | null>(null);

  return (
    <Stack spacing={0.5}>
      <Button
        component="label"
        variant="outlined"
        color={nombre ? "success" : "inherit"}
        startIcon={nombre ? <CheckCircleRoundedIcon fontSize="small" /> : <PhotoCameraRoundedIcon fontSize="small" />}
        sx={{
          justifyContent: "flex-start",
          py: 1.25,
          px: 2,
          borderStyle: "dashed",
          borderColor: nombre ? "success.main" : "divider",
          color: nombre ? "success.main" : "text.secondary",
          textAlign: "left",
        }}
      >
        <Typography
          component="span"
          variant="body2"
          sx={{
            fontWeight: 600,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {nombre ?? label}
        </Typography>
        <input
          type="file"
          name="foto"
          accept="image/*"
          hidden
          onChange={(e) => setNombre(e.target.files?.[0]?.name ?? null)}
        />
      </Button>
      {nombre && (
        <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5 }}>
          Archivo listo para subir · toca de nuevo para cambiarlo
        </Typography>
      )}
    </Stack>
  );
}
