"use client";

import Link from "next/link";
import IconButton, { type IconButtonProps } from "@mui/material/IconButton";

export default function LinkIconButton({ href, ...props }: IconButtonProps & { href: string }) {
  return <IconButton component={Link} href={href} {...props} />;
}
