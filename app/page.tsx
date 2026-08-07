import { redirect } from "next/navigation";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import HomeIcon from "@mui/icons-material/Home";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import { getCurrentUser } from "@/src/lib/auth";
import { getBalanceCents } from "@/src/lib/queries/tacuba";
import { sumComprasPendientesCents } from "@/src/lib/queries/casa";
import { formatCents } from "@/src/lib/money";
import AppShell from "@/src/components/AppShell";
import LinkButton from "@/src/components/LinkButton";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [balance, pendiente] = await Promise.all([
    user.accessTacuba ? getBalanceCents() : Promise.resolve(null),
    user.accessCasa ? sumComprasPendientesCents() : Promise.resolve(null),
  ]);

  return (
    <AppShell user={user} active="home">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Hola, {user.name}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Que quieres revisar hoy?
          </Typography>
        </Box>

        {!user.accessTacuba && !user.accessCasa && (
          <Alert severity="warning">Tu cuenta no tiene acceso a ningun modulo todavia. Pidele al administrador que lo habilite.</Alert>
        )}

        <Grid container spacing={3}>
          {user.accessTacuba && (
            <Grid size={{ xs: 12, md: user.accessCasa ? 6 : 8 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                  >
                    <HomeIcon fontSize="inherit" /> Tacuba — Gastos e Ingresos para Cuido de los Abuelos
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {formatCents(balance ?? 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    saldo actual de la cuenta
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, gap: 1, flexWrap: "wrap" }}>
                  <LinkButton href="/tacuba" variant="contained">
                    Entrar
                  </LinkButton>
                  <LinkButton href="/tacuba/ingresos/new" variant="contained">
                    + Ingreso
                  </LinkButton>
                  <LinkButton href="/tacuba/gastos/new" variant="contained">
                    + Gasto
                  </LinkButton>
                </CardActions>
              </Card>
            </Grid>
          )}

          {user.accessCasa && (
            <Grid size={{ xs: 12, md: user.accessTacuba ? 6 : 8 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                  >
                    <ShoppingBasketIcon fontSize="inherit" /> Casa — gastos compartidos
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {formatCents(pendiente ?? 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    pendiente de repartir en un corte
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, gap: 1, flexWrap: "wrap" }}>
                  <LinkButton href="/casa" variant="contained" color="secondary">
                    Entrar
                  </LinkButton>
                  <LinkButton href="/casa/compras/new" variant="contained" color="secondary">
                    + Compra
                  </LinkButton>
                  <LinkButton href="/casa/cortes" variant="contained" color="secondary">
                    Cortes
                  </LinkButton>
                </CardActions>
              </Card>
            </Grid>
          )}
        </Grid>
      </Stack>
    </AppShell>
  );
}
