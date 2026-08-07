import { formatDateOnly } from "@/src/lib/date";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
import LinkButton from "@/src/components/LinkButton";
import { getBalanceCents, listIngresos, listGastosTacuba } from "@/src/lib/queries/tacuba";
import { formatCents } from "@/src/lib/money";

export default async function TacubaDashboard() {
  const [balance, ingresos, gastos] = await Promise.all([
    getBalanceCents(),
    listIngresos(undefined, 5),
    listGastosTacuba(undefined, 5),
  ]);

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            Saldo actual
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            {formatCents(balance)}
          </Typography>
        </CardContent>
      </Card>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <LinkButton href="/tacuba/ingresos/new" variant="contained">
          + Ingreso
        </LinkButton>
        <LinkButton href="/tacuba/gastos/new" variant="contained" color="secondary">
          + Gasto
        </LinkButton>
        <LinkButton href="/tacuba/categorias" variant="contained">
          Categorias
        </LinkButton>
        <LinkButton href="/tacuba/cortes" variant="contained">
          Cortes
        </LinkButton>
        <LinkButton href="/tacuba/reportes" variant="contained">
          Reportes
        </LinkButton>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Ultimos ingresos
              </Typography>
              <List dense>
                {ingresos.map((i) => (
                  <ListItem key={i.id} disableGutters>
                    <ListItemText
                      primary={`${i.persona.emoji} ${i.persona.nombre} — ${formatCents(i.montoCents)}`}
                      secondary={formatDateOnly(i.fecha)}
                    />
                  </ListItem>
                ))}
                {ingresos.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Sin ingresos todavia.
                  </Typography>
                )}
              </List>
              <LinkButton href="/tacuba/ingresos" size="small" variant="contained">
                Ver todos
              </LinkButton>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Ultimos gastos
              </Typography>
              <List dense>
                {gastos.map((g) => (
                  <ListItem key={g.id} disableGutters>
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Chip size="small" label={`${g.categoria.emoji} ${g.categoria.nombre}`} />
                          <span>{formatCents(g.montoCents)}</span>
                        </Stack>
                      }
                      secondary={formatDateOnly(g.fecha)}
                    />
                  </ListItem>
                ))}
                {gastos.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Sin gastos todavia.
                  </Typography>
                )}
              </List>
              <LinkButton href="/tacuba/gastos" size="small" variant="contained">
                Ver todos
              </LinkButton>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
