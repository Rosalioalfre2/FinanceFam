import { formatDateOnly } from "@/src/lib/date";
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
import LinkButton from "@/src/components/LinkButton";
import { listComprasPendientes, sumComprasPendientesCents } from "@/src/lib/queries/casa";
import { formatCents } from "@/src/lib/money";

export default async function CasaDashboard() {
  const [pendientesCents, pendientes] = await Promise.all([
    sumComprasPendientesCents(),
    listComprasPendientes(),
  ]);

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            Total pendiente de corte
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            {formatCents(pendientesCents)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {pendientes.length} compra(s) sin incluir en un corte todavia.
          </Typography>
        </CardContent>
      </Card>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <LinkButton href="/casa/compras/new" variant="contained">
          + Compra
        </LinkButton>
        <LinkButton href="/casa/categorias" variant="contained">
          Categorias
        </LinkButton>
        <LinkButton href="/casa/cortes" variant="contained">
          Cortes
        </LinkButton>
        <LinkButton href="/casa/reportes" variant="contained">
          Reportes
        </LinkButton>
      </Stack>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Compras pendientes
          </Typography>
          <List dense>
            {pendientes.map((c) => (
              <ListItem key={c.id} disableGutters>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Chip size="small" label={`${c.categoria.emoji} ${c.categoria.nombre}`} />
                      <span>
                        {c.descripcion} — {formatCents(c.montoCents)}
                      </span>
                    </Stack>
                  }
                  secondary={`${c.comprador.emoji} ${c.comprador.nombre} · ${formatDateOnly(c.fecha)} · entre ${c.participantes.length} persona(s)`}
                />
              </ListItem>
            ))}
            {pendientes.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Sin compras pendientes.
              </Typography>
            )}
          </List>
        </CardContent>
      </Card>
    </Stack>
  );
}
