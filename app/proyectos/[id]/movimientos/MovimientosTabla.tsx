"use client";

import { useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PhotoRoundedIcon from "@mui/icons-material/PhotoRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import AmountText from "@/src/components/AmountText";
import ConfirmDialog from "@/src/components/ConfirmDialog";
import MovimientoDialog, { type MovimientoFormProps, type MovimientoInitialData } from "@/src/components/MovimientoDialog";
import { formData, useAccion } from "@/src/components/useAccion";
import { eliminarMovimientoAction } from "@/src/lib/actions/proyectos";
import { formatDateOnly } from "@/src/lib/date";

export type MovimientoFila = MovimientoInitialData & {
  titulo: string;
  categoriaLabel: string;
  participanteLabel: string;
  corte: { id: number; label: string; cerrado: boolean } | null;
};

export default function MovimientosTabla({
  filas,
  puedeEditar,
  usaCortes,
  ...form
}: MovimientoFormProps & { filas: MovimientoFila[]; puedeEditar: boolean; usaCortes: boolean }) {
  const [sel, setSel] = useState<MovimientoFila | null>(null);
  const [borrar, setBorrar] = useState<number | null>(null);
  const [pendiente, ejecutar] = useAccion();

  const editable = (m: MovimientoFila) => puedeEditar && !m.corte?.cerrado;
  const monto = (m: MovimientoFila) => (
    <AmountText
      cents={m.montoCents}
      kind={m.tipo === "ingreso" ? "income" : "expense"}
      showSign
      variant="body2"
      sx={{ fontWeight: 700 }}
    />
  );
  // solo los gastos se dividen; mismo dato que usa la liquidacion
  const pagan = (m: MovimientoFila) =>
    m.tipo === "gasto"
      ? form.participantes
          .filter((p) => m.divisionIds.includes(p.id))
          .map((p) => p.nombre)
          .join(", ")
      : "";
  const corteChip = (m: MovimientoFila) => {
    if (!m.corte) return null;
    const props = {
      size: "small" as const,
      label: m.corte.label,
      icon: m.corte.cerrado ? <LockRoundedIcon /> : undefined,
    };
    return usaCortes ? (
      <Chip {...props} component={Link} href={`/proyectos/${form.proyectoId}/cortes/${m.corte.id}`} clickable />
    ) : (
      <Chip {...props} />
    );
  };

  const columnas: GridColDef<MovimientoFila>[] = [
    { field: "fecha", headerName: "Fecha", width: 115, valueFormatter: (v: string) => formatDateOnly(v) },
    {
      field: "titulo",
      headerName: "Detalle",
      flex: 2,
      minWidth: 220,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", height: "100%", minWidth: 0 }}>
          <Typography variant="body2" noWrap title={row.comentario ?? undefined} sx={{ fontWeight: 600 }}>
            {row.titulo}
          </Typography>
          {corteChip(row)}
        </Stack>
      ),
    },
    { field: "categoriaLabel", headerName: "Categoría", flex: 1, minWidth: 160 },
    { field: "participanteLabel", headerName: "Quién", flex: 1, minWidth: 130 },
    ...(form.dividirGastos
      ? [
          {
            field: "pagan",
            headerName: "Pagan",
            flex: 1.5,
            minWidth: 180,
            valueGetter: (_: unknown, row: MovimientoFila) => pagan(row) || "—",
            renderCell: ({ value }: { value?: string }) => <span title={value}>{value}</span>,
          } satisfies GridColDef<MovimientoFila>,
        ]
      : []),
    {
      field: "montoCents",
      headerName: "Monto",
      type: "number",
      width: 130,
      valueGetter: (v: number, row) => (row.tipo === "ingreso" ? v : -v),
      renderCell: ({ row }) => monto(row),
    },
    {
      field: "acciones",
      headerName: "Acciones",
      width: 140,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "right",
      headerAlign: "right",
      renderCell: ({ row }) => (
        <>
          {row.fotoUrl && (
            <Tooltip title="Ver comprobante">
              <IconButton size="small" component="a" href={row.fotoUrl} target="_blank" rel="noreferrer">
                <PhotoRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={editable(row) ? "Editar" : "Ver detalle"}>
            <IconButton size="small" aria-label={editable(row) ? "editar" : "ver"} onClick={() => setSel(row)}>
              {editable(row) ? <EditRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          {editable(row) && (
            <Tooltip title="Eliminar">
              <IconButton size="small" color="error" aria-label="eliminar" onClick={() => setBorrar(row.id)}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <Paper variant="outlined" sx={{ display: { xs: "none", md: "block" } }}>
        <DataGrid
          rows={filas}
          columns={columnas}
          autoHeight
          density="compact"
          disableRowSelectionOnClick
          localeText={esES.components.MuiDataGrid.defaultProps.localeText}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          pageSizeOptions={[25, 50, 100]}
          sx={{ border: 0 }}
        />
      </Paper>

      <Paper variant="outlined" sx={{ display: { xs: "block", md: "none" } }}>
        <List disablePadding>
          {filas.map((m) => (
            <ListItemButton key={m.id} divider onClick={() => setSel(m)} sx={{ gap: 1 }}>
              <ListItemText primary={m.titulo} secondary={`${formatDateOnly(m.fecha)} · ${m.categoriaLabel}`} />
              {monto(m)}
            </ListItemButton>
          ))}
        </List>
      </Paper>

      {sel && editable(sel) && (
        <MovimientoDialog
          {...form}
          initial={sel}
          onClose={() => setSel(null)}
          extraAction={
            <Button color="error" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => setBorrar(sel.id)}>
              Eliminar
            </Button>
          }
        />
      )}

      {sel && !editable(sel) && (
        <Dialog open onClose={() => setSel(null)} maxWidth="xs" fullWidth>
          <DialogTitle>{sel.titulo}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={1}>
              {monto(sel)}
              <Typography variant="body2">{formatDateOnly(sel.fecha)}</Typography>
              <Typography variant="body2">{sel.categoriaLabel}</Typography>
              {sel.participanteLabel && <Typography variant="body2">{sel.participanteLabel}</Typography>}
              {form.dividirGastos && pagan(sel) && (
                <Typography variant="body2">Dividido entre {pagan(sel)}</Typography>
              )}
              {sel.comentario && <Typography variant="body2">{sel.comentario}</Typography>}
              <Box>{corteChip(sel)}</Box>
              {sel.fotoUrl && (
                <Box component="img" src={sel.fotoUrl} alt="Comprobante" sx={{ maxHeight: 320, objectFit: "contain" }} />
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSel(null)}>Cerrar</Button>
          </DialogActions>
        </Dialog>
      )}

      <ConfirmDialog
        open={borrar !== null}
        message="¿Eliminar este movimiento? Esta acción no se puede deshacer."
        onClose={() => setBorrar(null)}
        onConfirm={() => {
          if (pendiente || borrar === null) return;
          ejecutar(eliminarMovimientoAction, formData({ proyectoId: form.proyectoId, id: borrar }), {
            ok: "Movimiento eliminado",
            error: "No se pudo eliminar el movimiento.",
            alTerminar: () => setSel(null),
          });
          setBorrar(null);
        }}
      />
    </>
  );
}
