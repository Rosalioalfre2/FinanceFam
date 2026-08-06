import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ThemeToggleButton from "@/src/theme/ThemeToggleButton";

export default function PublicNavbar() {
  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar sx={{ gap: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          FinanceFam
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <ThemeToggleButton />
      </Toolbar>
    </AppBar>
  );
}
