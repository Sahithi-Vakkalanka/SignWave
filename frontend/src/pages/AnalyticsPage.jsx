import { useEffect, useState } from "react";
import { Box, LinearProgress, MenuItem, Paper, Select, Typography } from "@mui/material";
import { CheckCircle, History, Whatshot, ArrowUpward, ArrowDownward } from "@mui/icons-material";
import Plotly from "plotly.js-basic-dist-min";
import createPlotlyComponent from "react-plotly.js/factory";
import { getAnalytics } from "./api";

const Plot = createPlotlyComponent(Plotly);
const card = { p: 2, borderRadius: 3, boxShadow: "none", border: "1px solid", borderColor: "divider" };
const sign = (n) => (n < 0 ? "-" : "+") + Math.abs(n);

export default function AnalyticsPage({ attempts }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  useEffect(() => { getAnalytics(days, attempts).then(setData); }, [days, attempts]);
  if (!data) return <LinearProgress />;

  const { stats: s, progress, topics } = data;
  const tiles = [
    ["ISL Sign Accuracy", `${s.accuracy}%`, s.accuracyChange, "%", CheckCircle, "#22b573"],
    ["Time Spent", `${Math.floor(s.minutes / 60)}h ${s.minutes % 60}m`, Math.round(s.minutesChange / 6) / 10, "h", History, "#6c3ce9"],
    ["Learning Streak", `${s.streak} Days`, s.streakChange, "", Whatshot, "#ffa53b"],
  ];

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Analytics</Typography>
          <Typography color="text.secondary">Track your learning journey and performance</Typography>
        </Box>
        <Select size="small" value={days} onChange={(e) => setDays(e.target.value)} sx={{ bgcolor: "background.paper", borderRadius: 3, fontWeight: 700 }}>
          {[7, 30, 90].map((d) => <MenuItem key={d} value={d}>Last {d} Days</MenuItem>)}
        </Select>
      </Box>

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(3,1fr)" } }}>
        {tiles.map(([label, value, change, unit, Icon, color]) => (
          <Paper key={label} sx={{ ...card, display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 46, height: 46, borderRadius: "50%", bgcolor: color + "22", display: "grid", placeItems: "center" }}>
              <Icon sx={{ color, fontSize: 30 }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">{label}</Typography>
              <Typography variant="h6" fontWeight={700}>{value}</Typography>
            </Box>
            <Typography variant="body2" sx={{ color: change < 0 ? "#d64545" : "#17a35f", fontWeight: 700, display: "flex", alignItems: "center" }}>
              {change < 0 ? <ArrowDownward fontSize="inherit" /> : <ArrowUpward fontSize="inherit" />}{sign(change)}{unit}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", lg: "2.1fr 1fr" } }}>
        <Paper sx={{ ...card, minWidth: 0 }}>
          <Typography fontWeight={700}>Your Progress Over Time</Typography>
          <Plot
            data={[{ x: progress.x, y: progress.y, type: "scatter", mode: "lines+markers",
              fill: "tozeroy", fillcolor: "rgba(108,60,233,0.15)", line: { color: "#6c3ce9" } }]}
            layout={{ height: 260, margin: { l: 45, r: 10, t: 10, b: 30 },
              paper_bgcolor: "transparent", plot_bgcolor: "transparent", font: { color: "#8a87a8" },
              xaxis: { tickvals: progress.tickvals, ticktext: progress.ticktext, showgrid: false, zeroline: false },
              yaxis: { range: [0, 108], tickvals: [0, 25, 50, 75, 100], ticktext: ["0%", "25%", "50%", "75%", "100%"]} }}
            config={{ displayModeBar: false, responsive: true }}
            useResizeHandler style={{ width: "100%" }}
          />
        </Paper>
        <Paper sx={card}>
          <Typography fontWeight={700} mb={2}>Top Topics</Typography>
          {topics.length === 0 && <Typography variant="body2">No tests taken in this period.</Typography>}
          {topics.map((t) => (
            <Box key={t.name} sx={{ display: "flex", alignItems: "flex-end", gap: 2, mb: 2.5 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={600} mb={0.5}>{t.name}</Typography>
                <LinearProgress variant="determinate" value={t.score} aria-label={t.name}
                  sx={{ height: 6, borderRadius: 3, bgcolor: "action.hover", "& .MuiLinearProgress-bar": { bgcolor: t.color } }} />
              </Box>
              <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1 }}>{t.score}%</Typography>
            </Box>
          ))}
        </Paper>
      </Box>
    </Box>
  );
}
