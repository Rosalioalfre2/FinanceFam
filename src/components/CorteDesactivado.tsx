import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";

export default function CorteDesactivado({
  proyectoId,
  esDueno,
}: {
  proyectoId: number;
  esDueno: boolean;
}) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <EmptyState
        icon={<EventRepeatRoundedIcon />}
        title="Los cortes están desactivados en este proyecto"
        description={
          esDueno
            ? "Los cortes te permiten agrupar ingresos y gastos por periodo (por ejemplo, cada quincena o cada mes) para cerrar cuentas. Puedes activarlos en los ajustes del proyecto."
            : "Los cortes te permiten agrupar movimientos por periodo para cerrar cuentas. Pide al dueño del proyecto que los active en ajustes."
        }
        action={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "center" }}>
            {esDueno && (
              <LinkButton
                href={`/proyectos/${proyectoId}/ajustes`}
                variant="contained"
                startIcon={<SettingsRoundedIcon />}
              >
                Ir a ajustes para activarlos
              </LinkButton>
            )}
            <LinkButton href={`/proyectos/${proyectoId}`} variant="outlined">
              Volver al resumen
            </LinkButton>
          </Stack>
        }
      />
    </Paper>
  );
}
