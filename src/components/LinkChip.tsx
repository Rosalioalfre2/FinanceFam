"use client";

import Link from "next/link";
import Chip, { type ChipProps } from "@mui/material/Chip";

export default function LinkChip({ href, ...props }: ChipProps & { href: string }) {
  return <Chip component={Link} href={href} clickable {...props} />;
}
