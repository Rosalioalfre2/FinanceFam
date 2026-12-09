import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AmountText, { type AmountKind } from "@/src/components/AmountText";

export default function StatCard({
  label,
  cents,
  kind = "neutral",
  showSign = false,
  subtitle,
  icon,
}: {
  label: string;
  cents: number;
  kind?: AmountKind;
  showSign?: boolean;
  subtitle?: string;
  icon?: React.ReactNode;
}) {
  const accentColor =
    kind === "income"
      ? "success.main"
      : kind === "expense"
        ? "error.main"
        : kind === "balance"
          ? cents >= 0
            ? "success.main"
            : "error.main"
          : "primary.main";

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="overline" color="text.secondary" sx={{ fontSize: "0.72rem" }}>
              {label}
            </Typography>
            {icon && (
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 2,
                  bgcolor: "action.hover",
                  color: accentColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
          </Stack>

          <AmountText
            cents={cents}
            kind={kind}
            showSign={showSign}
            component="div"
            variant="h4"
            sx={{ fontWeight: 800, letterSpacing: "-0.025em" }}
          />

          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
