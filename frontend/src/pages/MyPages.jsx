import { useEffect, useState } from "react";
import { Box, ThemeProvider, createTheme, useTheme } from "@mui/material";
import Sidebar from "./Sidebar";
import AnalyticsPage from "./AnalyticsPage";
import SettingsPage from "./SettingsPage";
import { loadSettings } from "./api";

export default function MyPages({ route }) {
  const base = useTheme();
  const [settings, setSettings] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [failed, setFailed] = useState(false);
  const isSettings = route === "#/settings";

  useEffect(() => {
    loadSettings()
      .then((s) => { setSettings(s); setDarkMode(s.darkMode); })
      .catch(() => setFailed(true));
  }, []);

  // Keeps the project's font and colour, and adds dark mode for these two pages
  const theme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: { main: base.palette.primary.main },
      background: darkMode ? { default: "#100d2b", paper: "#1b1740" } : { default: "#f4f2ff", paper: "#fff" },
    },
    typography: { fontFamily: base.typography.fontFamily, button: { textTransform: "none" } },
  });

  const navigate = (label) => {
    const links = { Dashboard: "#/", Analytics: "#/analytics", "Profile Settings": "#/settings" };
    if (links[label]) window.location.hash = links[label];
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, minHeight: "100vh",
        bgcolor: "background.default", color: "text.primary" }}>
        <Sidebar page={isSettings ? "Profile Settings" : "Analytics"} onNavigate={navigate} />
        <Box component="main" sx={{ flex: 1, p: 3, minWidth: 0 }}>
          {!isSettings ? <AnalyticsPage />
            : failed ? <p>Couldn't load your settings. Check that the backend is running, then refresh.</p>
            : !settings ? <p>Loading...</p>
            : <SettingsPage settings={settings} onSave={setSettings} darkMode={darkMode} onDarkMode={setDarkMode} />}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
