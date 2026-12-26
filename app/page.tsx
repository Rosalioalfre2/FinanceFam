import { redirect } from "next/navigation";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import { getCurrentUser } from "@/src/lib/auth";
import { listProyectosDe, type Rol } from "@/src/lib/proyectos";
import { getTotales } from "@/src/lib/queries/proyectos";
import { formatCents } from "@/src/lib/money";
import { listOrgsDe } from "@/src/lib/organizaciones";
import AppShell from "@/src/components/AppShell";
import AmountText from "@/src/components/AmountText";
import EmptyState from "@/src/components/EmptyState";
import LinkButton from "@/src/components/LinkButton";

const ROL_LABEL: Record<Rol, string> = {
  dueno: "Dueño",
  aprobador: "Aprobador",
  editor: "Editor",
  lector: "Solo lectura",
};

const ROL_COLOR: Record<Rol, "primary" | "secondary" | "default"> = {
  dueno: "primary",
  aprobador: "secondary",
  editor: "secondary",
  lector: "default",
};

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [proyectos, organizaciones] = await Promise.all([listProyectosDe(user.id), listOrgsDe(user.id)]);
  const totalesList = await Promise.all(proyectos.map((p) => getTotales(p.id)));
  const items = proyectos.map((proyecto, idx) => ({
    proyecto,
    totales: totalesList[idx],
  }));

  return (
    <AppShell user={user} section="home">
      <Stack spacing={3.5}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Hola, {user.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              Elige un proyecto para ver tus cuentas o crea uno nuevo.
            </Typography>
          </Box>

          {organizaciones.length > 0 && (
            <LinkButton
              href="/proyectos/nuevo"
              variant="contained"
              size="large"
              startIcon={<AddRoundedIcon />}
              sx={{ alignSelf: { xs: "stretch", sm: "center" }, flexShrink: 0 }}
            >
              Nuevo proyecto
            </LinkButton>
          )}
        </Stack>

        {organizaciones.length === 0 && (
          <Paper variant="outlined">
            <EmptyState
              icon={<FolderOpenRoundedIcon fontSize="medium" />}
              title="Todavía no perteneces a ninguna organización"
              description="Pide a un administrador que te agregue para ver o crear proyectos."
            />
          </Paper>
        )}

        {organizaciones.map((org) => {
          const propios = items.filter((i) => i.proyecto.organizacionId === org.id);
          return (
            <Stack key={org.id} spacing={2}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {org.nombre}
                </Typography>
                {org.rol === "admin" && (
                  <LinkButton href={`/organizaciones/${org.id}`} variant="outlined" size="small">
                    Administrar
                  </LinkButton>
                )}
              </Stack>

              {propios.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Aún no tienes proyectos en esta organización.
                </Typography>
              ) : (
          <Grid container spacing={2.5}>
            {propios.map(({ proyecto, totales }) => {
              const presupuesto = proyecto.presupuestoCents;
              const avancePct = presupuesto ? Math.round((totales.gastoCents / presupuesto) * 100) : null;
              const progressColor =
                avancePct == null ? "primary" : avancePct >= 100 ? "error" : avancePct >= 80 ? "warning" : "primary";
              const puedeEditar = proyecto.rol !== "lector";

              return (
                <Grid key={proyecto.id} size={{ xs: 12, sm: 6, lg: propios.length === 1 ? 6 : 4 }}>
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      transition: "border-color 150ms ease, transform 150ms ease",
                      "&:hover": {
                        borderColor: "primary.main",
                      },
                    }}
                  >
                    <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 3,
                            bgcolor: "action.hover",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.6rem",
                            flexShrink: 0,
                          }}
                        >
                          {proyecto.emoji}
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                            <Typography variant="h6" noWrap sx={{ fontWeight: 700 }}>
                              {proyecto.nombre}
                            </Typography>
                            <Chip
                              label={ROL_LABEL[proyecto.rol]}
                              size="small"
                              color={ROL_COLOR[proyecto.rol]}
                              variant="outlined"
                              sx={{ flexShrink: 0 }}
                            />
                          </Stack>
                          {proyecto.descripcion && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mt: 0.25,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {proyecto.descripcion}
                            </Typography>
                          )}
                        </Box>
                      </Stack>

                      <Box>
                        <Typography variant="overline" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                          Balance actual
                        </Typography>
                        <AmountText
                          cents={totales.balanceCents}
                          kind="balance"
                          showSign
                          component="div"
                          variant="h4"
                          sx={{ fontWeight: 800, letterSpacing: "-0.025em" }}
                        />
                        <Stack direction="row" spacing={2} sx={{ mt: 0.5, flexWrap: "wrap" }}>
                          <Typography variant="caption" color="text.secondary">
                            Ingresos:{" "}
                            <AmountText cents={totales.ingresoCents} kind="income" variant="caption" />
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Gastos:{" "}
                            <AmountText cents={totales.gastoCents} kind="expense" variant="caption" />
                          </Typography>
                        </Stack>
                      </Box>

                      {presupuesto != null && avancePct != null && (
                        <Box sx={{ mt: "auto" }}>
                          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 0.75 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                              Presupuesto
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 700,
                                color:
                                  avancePct >= 100
                                    ? "error.main"
                                    : avancePct >= 80
                                      ? "warning.main"
                                      : "text.secondary",
                              }}
                            >
                              {avancePct}% usado
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(avancePct, 100)}
                            color={progressColor}
                            sx={{ height: 8, borderRadius: 4, bgcolor: "action.hover" }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                            {formatCents(totales.gastoCents)} de {formatCents(presupuesto)}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>

                    <Divider />

                    <CardActions sx={{ px: 2.5, py: 1.5, gap: 1, justifyContent: "space-between", flexWrap: "wrap" }}>
                      <LinkButton
                        href={`/proyectos/${proyecto.id}`}
                        variant="contained"
                        size="small"
                        endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
                      >
                        Entrar
                      </LinkButton>
                      {puedeEditar && (
                        <LinkButton
                          href={`/proyectos/${proyecto.id}/movimientos?nuevo=gasto`}
                          variant="outlined"
                          size="small"
                          color="error"
                        >
                          + Gasto
                        </LinkButton>
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
              )}
            </Stack>
          );
        })}
      </Stack>
    </AppShell>
  );
}
