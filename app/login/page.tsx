import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import { loginAction } from "@/src/lib/actions/auth";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const error = searchParams?.error === "1";
  const next = typeof searchParams?.next === "string" ? searchParams.next : "/";

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Paper elevation={3} sx={{ p: 4, width: "100%", maxWidth: 380 }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              FinanceFam
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tacuba + Casa — inicia sesion
            </Typography>
          </Box>

          {error && <Alert severity="error">Usuario o contrasena incorrectos.</Alert>}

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
                label="Contrasena"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                fullWidth
              />
              <Button type="submit" variant="contained" size="large">
                Entrar
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Box>
  );
}
