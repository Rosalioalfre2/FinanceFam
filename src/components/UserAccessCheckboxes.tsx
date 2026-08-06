"use client";

import Stack from "@mui/material/Stack";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

export default function UserAccessCheckboxes({
  defaultValues,
}: {
  defaultValues?: { accessTacuba: boolean; accessCasa: boolean; isAdmin: boolean; active: boolean };
}) {
  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
      <FormControlLabel
        control={<Checkbox name="accessTacuba" defaultChecked={defaultValues?.accessTacuba} />}
        label="Acceso Tacuba"
      />
      <FormControlLabel
        control={<Checkbox name="accessCasa" defaultChecked={defaultValues?.accessCasa} />}
        label="Acceso Casa"
      />
      <FormControlLabel
        control={<Checkbox name="isAdmin" defaultChecked={defaultValues?.isAdmin} />}
        label="Administrador"
      />
      {defaultValues && (
        <FormControlLabel
          control={<Checkbox name="active" defaultChecked={defaultValues.active} />}
          label="Cuenta activa"
        />
      )}
    </Stack>
  );
}
