import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import Home from "./pages/Home.jsx";
import SignToText from "./pages/SignToText.jsx";
import MyPages from "./pages/MyPages.jsx";

const theme = createTheme({
  palette: { primary: { main: "#6c3df5" }, secondary: { main: "#00bcd4" } },
  typography: { fontFamily: "Poppins, Arial, sans-serif" },
  shape: { borderRadius: 16 },
});

function App() {
  // tiny hash router: "#/sign-to-text" or home
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const on = () => { setRoute(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
    if (route === "#/analytics" || route === "#/settings") return <MyPages route={route} />;
  return route === "#/sign-to-text" ? <SignToText /> : <Home />;
  
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}><CssBaseline /><App /></ThemeProvider>
);
