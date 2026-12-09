import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import { loginAction } from "@/src/lib/actions/auth";
import ThemeToggleButton from "@/src/theme/ThemeToggleButton";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const error = searchParams?.error === "1";
  const next = typeof searchParams?.next === "string" ? searchParams.next : "/";

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        px: 2,
        py: 4,
        bgcolor: "background.default",
      }}
    >
      <Box sx={{ position: "absolute", top: 16, right: 16 }}>
        <ThemeToggleButton />
      </Box>

      <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 }, width: "100%", maxWidth: 400 }}>
        <Stack spacing={3}>
          <Stack spacing={1.25} sx={{ alignItems: "center", textAlign: "center" }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3.5,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AccountBalanceWalletRoundedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: "-0.025em" }}>
                FinanceFam
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Inicia sesión para ver las cuentas de la familia
              </Typography>
            </Box>
          </Stack>

          {error && <Alert severity="error">Usuario o contraseña incorrectos.</Alert>}

          <form action={loginAction}>
            <Stack spacing={2}>
              <input type="hidden" name="next" value={next} />
              <TextField
                label="Usuario"
                name="username"
                autoComplete="username"
                required
                fullWidth
              />
              <TextField
                label="Contraseña"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                fullWidth
              />
              <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 0.5 }}>
                Entrar
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Box>
  );
}
