"use client";

import type { FormEventHandler, ReactNode } from "react";
import Button from "@mui/material/Button";
import Dialog, { type DialogProps } from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

export default function FormDialog({
  open,
  title,
  onClose,
  onSubmit,
  pendiente,
  submitLabel = "Guardar",
  extraAction,
  maxWidth = "xs",
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  pendiente: boolean;
  submitLabel?: string;
  extraAction?: ReactNode;
  maxWidth?: DialogProps["maxWidth"];
  children: ReactNode;
}) {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      open={open}
      onClose={pendiente ? undefined : onClose}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={movil}
    >
      <form onSubmit={onSubmit} noValidate style={{ display: "contents" }}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, py: 1.5 }}>
          {title}
          <IconButton aria-label="cerrar" onClick={onClose} disabled={pendiente} size="small">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>{children}</DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          {extraAction}
          <Button onClick={onClose} color="inherit" disabled={pendiente} sx={{ ml: "auto" }}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" loading={pendiente}>
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
