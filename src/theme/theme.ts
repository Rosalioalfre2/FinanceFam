import { alpha, createTheme, type PaletteMode } from "@mui/material/styles";

export function buildTheme(mode: PaletteMode) {
  const isDark = mode === "dark";

  const primaryMain = isDark ? "#60a5fa" : "#2563eb";
  const secondaryMain = isDark ? "#fb923c" : "#ea580c";
  const successMain = isDark ? "#4ade80" : "#16a34a";
  const errorMain = isDark ? "#f87171" : "#dc2626";
  const warningMain = isDark ? "#fbbf24" : "#d97706";

  const bgDefault = isDark ? "#0b0f17" : "#f5f7fa";
  const bgPaper = isDark ? "#131a26" : "#ffffff";
  const bgSubtle = isDark ? "#1a2333" : "#f8fafc";
  const textPrimary = isDark ? "#f8fafc" : "#0f172a";
  const textSecondary = isDark ? "#94a3b8" : "#64748b";
  const divider = isDark ? "#1e293b" : "#e2e8f0";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        contrastText: isDark ? "#0b0f17" : "#ffffff",
      },
      secondary: {
        main: secondaryMain,
        contrastText: isDark ? "#0b0f17" : "#ffffff",
      },
      success: {
        main: successMain,
        contrastText: isDark ? "#0b0f17" : "#ffffff",
      },
      error: {
        main: errorMain,
        contrastText: isDark ? "#0b0f17" : "#ffffff",
      },
      warning: {
        main: warningMain,
      },
      background: {
        default: bgDefault,
        paper: bgPaper,
      },
      text: {
        primary: textPrimary,
        secondary: textSecondary,
      },
      divider,
      action: {
        hover: isDark ? alpha("#94a3b8", 0.1) : alpha("#0f172a", 0.04),
        selected: isDark ? alpha("#60a5fa", 0.14) : alpha("#2563eb", 0.08),
      },
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h3: {
        fontWeight: 800,
        letterSpacing: "-0.03em",
        lineHeight: 1.15,
      },
      h4: {
        fontWeight: 700,
        letterSpacing: "-0.025em",
        lineHeight: 1.2,
      },
      h5: {
        fontWeight: 700,
        letterSpacing: "-0.02em",
        lineHeight: 1.25,
      },
      h6: {
        fontWeight: 700,
        letterSpacing: "-0.015em",
        lineHeight: 1.3,
      },
      subtitle1: {
        fontWeight: 600,
      },
      subtitle2: {
        fontWeight: 600,
      },
      overline: {
        fontWeight: 700,
        letterSpacing: "0.06em",
        lineHeight: 1.4,
      },
      button: {
        textTransform: "none",
        fontWeight: 600,
        letterSpacing: "-0.005em",
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: bgDefault,
            color: textPrimary,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          colorDefault: {
            backgroundColor: isDark ? alpha("#131a26", 0.86) : alpha("#ffffff", 0.88),
            backdropFilter: "blur(12px)",
            borderBottom: `1px solid ${divider}`,
            color: textPrimary,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
          outlined: {
            borderColor: divider,
            borderRadius: 16,
            boxShadow: isDark
              ? "0 1px 2px rgba(0, 0, 0, 0.28)"
              : "0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02)",
          },
          elevation1: {
            borderRadius: 16,
            border: `1px solid ${divider}`,
            boxShadow: isDark
              ? "0 2px 8px rgba(0, 0, 0, 0.32)"
              : "0 1px 3px rgba(15, 23, 42, 0.05), 0 4px 12px rgba(15, 23, 42, 0.03)",
          },
          elevation3: {
            borderRadius: 20,
            border: `1px solid ${divider}`,
            boxShadow: isDark
              ? "0 12px 32px rgba(0, 0, 0, 0.45)"
              : "0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)",
          },
        },
      },
      MuiCard: {
        defaultProps: {
          variant: "outlined",
        },
        styleOverrides: {
          root: {
            borderRadius: 16,
            borderColor: divider,
            backgroundImage: "none",
            boxShadow: isDark
              ? "0 1px 2px rgba(0, 0, 0, 0.25)"
              : "0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02)",
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: 20,
            "&:last-child": {
              paddingBottom: 20,
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingLeft: 16,
            paddingRight: 16,
            minHeight: 40,
            transition: "background-color 150ms ease, border-color 150ms ease, transform 120ms ease",
          },
          sizeSmall: {
            minHeight: 34,
            paddingLeft: 12,
            paddingRight: 12,
            fontSize: "0.84rem",
          },
          sizeLarge: {
            minHeight: 46,
            paddingLeft: 22,
            paddingRight: 22,
            fontSize: "0.95rem",
          },
          outlined: {
            borderColor: divider,
            "&:hover": {
              borderColor: isDark ? "#334155" : "#cbd5e1",
              backgroundColor: isDark ? alpha("#94a3b8", 0.08) : alpha("#0f172a", 0.03),
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: "medium",
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: isDark ? alpha("#0b0f17", 0.45) : "#ffffff",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: divider,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "#475569" : "#94a3b8",
            },
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 14,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-head": {
              backgroundColor: bgSubtle,
              color: textSecondary,
              fontSize: "0.75rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              borderBottom: `1px solid ${divider}`,
              whiteSpace: "nowrap",
              paddingTop: 12,
              paddingBottom: 12,
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&.MuiTableRow-hover:hover": {
              backgroundColor: isDark ? alpha("#94a3b8", 0.06) : alpha("#2563eb", 0.03),
            },
            "&:last-of-type > .MuiTableCell-body": {
              borderBottom: 0,
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderColor: divider,
            paddingTop: 11,
            paddingBottom: 11,
          },
          sizeSmall: {
            paddingTop: 10,
            paddingBottom: 10,
            paddingLeft: 14,
            paddingRight: 14,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
          sizeSmall: {
            fontSize: "0.78rem",
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            height: 3,
            borderTopLeftRadius: 3,
            borderTopRightRadius: 3,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
            minHeight: 44,
            paddingLeft: 14,
            paddingRight: 14,
            color: textSecondary,
            "&.Mui-selected": {
              color: primaryMain,
            },
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            alignItems: "center",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderLeft: `1px solid ${divider}`,
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            border: `1px solid ${divider}`,
          },
        },
      },
      MuiListItem: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: divider,
          },
        },
      },
    },
  });
}
