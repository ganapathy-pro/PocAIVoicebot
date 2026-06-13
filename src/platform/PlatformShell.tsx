import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { PlatformAppBar } from "./PlatformAppBar";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0b3d6d" },
    secondary: { main: "#c8922a" },
  },
});

export function PlatformShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <PlatformAppBar />
      {children}
    </ThemeProvider>
  );
}
