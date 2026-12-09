import Typography, { type TypographyProps } from "@mui/material/Typography";
import { formatCents } from "@/src/lib/money";

export type AmountKind = "income" | "expense" | "balance" | "neutral";

export default function AmountText({
  cents,
  kind = "neutral",
  showSign = false,
  component = "span",
  sx,
  ...props
}: Omit<TypographyProps, "children"> & {
  cents: number;
  kind?: AmountKind;
  showSign?: boolean;
}) {
  const color =
    kind === "income"
      ? "success.main"
      : kind === "expense"
        ? "error.main"
        : kind === "balance"
          ? cents > 0
            ? "success.main"
            : cents < 0
              ? "error.main"
              : "text.primary"
          : "text.primary";

  const prefix =
    showSign && cents !== 0
      ? kind === "income" || (kind === "balance" && cents > 0)
        ? "+"
        : kind === "expense"
          ? "-"
          : ""
      : "";

  const absCents = kind === "expense" ? Math.abs(cents) : cents;

  return (
    <Typography
      component={component}
      sx={[
        {
          fontVariantNumeric: "tabular-nums",
          fontWeight: 600,
          color,
          whiteSpace: "nowrap",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...props}
    >
      {prefix}
      {formatCents(absCents)}
    </Typography>
  );
}
