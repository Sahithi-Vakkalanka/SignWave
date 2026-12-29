import { useState } from "react";
import {
  AppBar, Toolbar, Box, Button, Container, Typography, Stack, Paper, Snackbar, Chip, Grid,
} from "@mui/material";
import PanToolIcon from "@mui/icons-material/PanTool";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import GroupsIcon from "@mui/icons-material/Groups";
import PublicIcon from "@mui/icons-material/Public";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import ViewInArIcon from "@mui/icons-material/ViewInAr";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import MicIcon from "@mui/icons-material/Mic";

const FEATURES = [
  { title: "Sign to Text", icon: <CameraAltIcon fontSize="large" />, ready: true, to: "#/sign-to-text" },
  { title: "Text to Sign (3D Avatar)", icon: <ViewInArIcon fontSize="large" /> },
  { title: "Sign to Speech", icon: <VolumeUpIcon fontSize="large" /> },
  { title: "Speech to Sign", icon: <MicIcon fontSize="large" /> },
];
const NAV = [["Home", "top"], ["About", "about"], ["Features", "features"], ["Statistics", "stats"], ["FAQ", null]];

export default function Home() {
  const [toast, setToast] = useState(false);
  const [heroOk, setHeroOk] = useState(true);
  const scrollTo = (id) => (id ? document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) : setToast(true));

  return (
    <Box id="top" sx={{ minHeight: "100vh", bgcolor: "#f4f2ff" }}>
      {/* HERO */}
      <Box sx={{ background: "linear-gradient(135deg,#1a1b5e 0%,#3a2a9c 55%,#7b4de0 100%)", color: "#fff", pb: 14 }}>
        <AppBar position="static" elevation={0} sx={{ bgcolor: "transparent" }}>
          <Toolbar sx={{ maxWidth: 1200, width: "100%", mx: "auto" }}>
            <PanToolIcon sx={{ color: "#6ec6ff", mr: 1 }} />
            <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>SignWave</Typography>
            <Stack direction="row" spacing={3} sx={{ display: { xs: "none", md: "flex" }, mr: 4 }}>
              {NAV.map(([t, id], i) => (
                <Typography key={t} onClick={() => scrollTo(id)}
                  sx={{ cursor: "pointer", fontSize: 14, borderBottom: i === 0 ? "2px solid #fff" : "none" }}>{t}</Typography>
              ))}
            </Stack>
            <Button variant="contained" sx={{ bgcolor: "#fff", color: "#3a2a9c", mr: 1, "&:hover": { bgcolor: "#eee" } }} onClick={() => setToast(true)}>Login</Button>
            <Button variant="contained" onClick={() => setToast(true)}>Sign Up</Button>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ pt: 8 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography sx={{ fontSize: { xs: 48, md: 72 }, fontWeight: 700, lineHeight: 1.1 }}>
                Sign<Box component="span" sx={{ color: "#a98bff" }}>Wave</Box>
              </Typography>
              <Typography variant="h6" sx={{ mt: 2, letterSpacing: 1 }}>Learn · Communicate · Include</Typography>
              <Typography sx={{ mt: 3, maxWidth: 460, opacity: 0.9 }}>
                An Interactive Indian Sign Language Learning, Assessment, and Communication Platform
              </Typography>
              <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
                <Button size="large" variant="contained" endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 8, px: 3 }} href="#/sign-to-text">Get Started</Button>
                <Button size="large" variant="outlined" startIcon={<PlayCircleOutlineIcon />}
                  sx={{ borderRadius: 8, px: 3, color: "#fff", borderColor: "#ffffff88" }}
                  onClick={() => scrollTo("features")}>Explore Features</Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={5} sx={{ textAlign: "center" }}>
              {heroOk ? (
                <Box component="img" src="/hero.png" alt="SignWave" onError={() => setHeroOk(false)} sx={{ maxWidth: "100%", maxHeight: 380 }} />
              ) : (
                <Box sx={{ width: 260, height: 260, mx: "auto", borderRadius: "50%", display: "grid", placeItems: "center",
                  background: "radial-gradient(circle,#ffffff33,#ffffff08)", boxShadow: "0 0 80px #a98bff88" }}>
                  <PanToolIcon sx={{ fontSize: 130, color: "#ffd9a8" }} />
                </Box>
              )}
              <Typography sx={{ fontFamily: "Caveat, cursive", fontSize: 32, mt: 2, color: "#d9ccff" }}>
                Bridging Communication Gaps
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* STATS STRIP */}
      <Container id="stats" maxWidth="lg" sx={{ mt: -7 }}>
        <Paper elevation={4} sx={{ p: 3, borderRadius: 6 }}>
          <Grid container spacing={2}>
            {[
              [<GroupsIcon color="primary" fontSize="large" />, "~7 Million", "Deaf & Hard of Hearing People in India"],
              [<PublicIcon color="primary" fontSize="large" />, "~70 Million", "Worldwide"],
              [<FavoriteIcon sx={{ color: "#e53935" }} fontSize="large" />, "SignWave Helps", "Build an Inclusive and Accessible World"],
            ].map(([icon, big, small]) => (
              <Grid item xs={12} md={4} key={big}>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
                  {icon}
                  <Box><Typography fontWeight={700}>{big}</Typography>
                    <Typography variant="body2" color="text.secondary">{small}</Typography></Box>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>

      {/* ABOUT + FEATURES */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={5} id="about">
            <Typography variant="h5" fontWeight={700}>What is SignWave?</Typography>
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              SignWave is your complete platform to learn Indian Sign Language (ISL), communicate
              through signs, and track your progress — all in one place!
            </Typography>
          </Grid>
          <Grid item xs={12} md={7} id="features">
            <Typography fontWeight={600} color="primary" sx={{ mb: 2 }}>Key Features at a Glance</Typography>
            <Grid container spacing={2}>
              {FEATURES.map((f) => (
                <Grid item xs={6} sm={3} key={f.title}>
                  <Paper onClick={() => (f.ready ? (window.location.hash = f.to) : setToast(true))}
                    sx={{ p: 2, textAlign: "center", cursor: "pointer", height: "100%", transition: ".2s",
                      border: f.ready ? "2px solid #6c3df5" : "2px solid transparent",
                      "&:hover": { transform: "translateY(-4px)", boxShadow: 6 } }}>
                    <Box sx={{ color: "primary.main" }}>{f.icon}</Box>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 1 }}>{f.title}</Typography>
                    {f.ready ? <Chip size="small" color="success" label="Live" sx={{ mt: 1 }} />
                             : <Chip size="small" label="Coming soon" sx={{ mt: 1 }} />}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>

      <Snackbar open={toast} autoHideDuration={2200} onClose={() => setToast(false)} message="Coming soon!" />
    </Box>
  );
}
