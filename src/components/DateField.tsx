"use client";

import { useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

/** DatePicker que envia "YYYY-MM-DD" (lo que esperan las actions y los filtros GET). */
export default function DateField({
  name,
  label,
  defaultValue,
  required,
  size = "medium",
}: {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
  size?: "small" | "medium";
}) {
  const [value, setValue] = useState<Dayjs | null>(defaultValue ? dayjs(defaultValue) : null);

  return (
    <>
      <DatePicker
        label={label}
        value={value}
        onChange={setValue}
        format="DD/MM/YYYY"
        slotProps={{ textField: { size, required, fullWidth: true }, field: { clearable: !required } }}
      />
      <input type="hidden" name={name} value={value?.isValid() ? value.format("YYYY-MM-DD") : ""} />
    </>
  );
}
