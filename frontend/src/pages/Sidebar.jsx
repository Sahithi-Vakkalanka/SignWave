import { Box, Button, Typography } from "@mui/material";
import { Home, School, MenuBook, AssignmentTurnedIn, BarChart, Person, Logout, BackHand } from "@mui/icons-material";

const items = [
  ["Dashboard", Home], ["ISL Learning", School], ["Dictionary", MenuBook],
  ["Assessment", AssignmentTurnedIn], ["Analytics", BarChart], ["Profile Settings", Person],
];

export default function Sidebar({ page, onNavigate }) {
  const link = { justifyContent: "flex-start", color: "#fff", textTransform: "none", borderRadius: 2, whiteSpace: "nowrap", flexShrink: 0 };
  return (
    <Box component="nav" sx={{ width: { md: 220 }, flexShrink: 0, p: 2, gap: 1, display: "flex",
      flexDirection: { xs: "row", md: "column" }, overflowX: "auto",
      background: "linear-gradient(180deg,#1b1670,#14104f)" }}>
      <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, mb: { md: 2 }, display: "flex", gap: 1, alignItems: "center" }}>
        <BackHand sx={{ color: "#6ea8ff" }} /> <span>Sign<Box component="span" sx={{ color: "#8f9bff" }}>Wave</Box></span>
      </Typography>
      {items.map(([label, Icon]) => (
        <Button key={label} startIcon={<Icon />} onClick={() => onNavigate(label)}
          sx={{ ...link, bgcolor: page === label ? "#5b35e0" : "transparent", "&:hover": { bgcolor: "#4a2ac0" } }}>
          {label}
        </Button>
      ))}
      <Button startIcon={<Logout />} sx={{ ...link, mt: { md: "auto" }, bgcolor: "#ffffff14" }}>Logout</Button>
    </Box>
  );
}
