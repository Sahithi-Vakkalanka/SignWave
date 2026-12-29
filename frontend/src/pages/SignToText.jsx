import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Container, Paper, Stack, Typography, LinearProgress } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";

const HOST = window.location.hostname || "localhost";
const WS_URL = `ws://${HOST}:8000/ws/sign-to-text`;
const API = `http://${HOST}:8000`;
const HAND_LINES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const pretty = (s) => s.replace(/_/g, " ");

export default function SignToText() {
  const videoRef = useRef(null), overlayRef = useRef(null), wsRef = useRef(null);
  const streamRef = useRef(null), runningRef = useRef(false);
  const grabRef = useRef(document.createElement("canvas"));
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState({ hands: false, recording: false, frames: 0 });
  const [pred, setPred] = useState(null);
  const [sentence, setSentence] = useState([]);
  const [signs, setSigns] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/signs`).then((r) => r.json()).then((d) => setSigns(d.signs)).catch(() => {});
    return () => stop();
  }, []);

  function stop() {
    runningRef.current = false;
    wsRef.current?.close(); wsRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const cv = overlayRef.current;
    cv?.getContext("2d").clearRect(0, 0, cv.width, cv.height);
    setRunning(false);
    setInfo({ hands: false, recording: false, frames: 0 });
  }

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    } catch {
      setError("Could not access the webcam. Allow camera permission and try again.");
      return;
    }
    const ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;
    ws.onopen = () => { runningRef.current = true; setRunning(true); sendFrame(); };
    ws.onmessage = (e) => { handle(JSON.parse(e.data)); setTimeout(sendFrame, 40); };
    ws.onerror = () => { setError("Cannot reach the backend. Start it with:  uvicorn server:app --port 8000"); stop(); };
    ws.onclose = () => { if (runningRef.current) stop(); };
  }

  // one frame in flight at a time: the next frame is sent after the reply arrives
  function sendFrame() {
    const v = videoRef.current, ws = wsRef.current;
    if (!runningRef.current || !ws || ws.readyState !== 1) return;
    if (!v.videoWidth) { setTimeout(sendFrame, 100); return; }
    const c = grabRef.current;
    c.width = 480; c.height = Math.round((480 * v.videoHeight) / v.videoWidth);
    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    c.toBlob((b) => b && b.arrayBuffer().then((buf) => ws.readyState === 1 && ws.send(buf)), "image/jpeg", 0.7);
  }

  function handle(m) {
    draw(m.landmarks);
    setInfo({ hands: m.hands, recording: m.recording, frames: m.frames });
    if (m.prediction) {
      setPred(m.prediction);
      if (m.prediction.accepted) setSentence((s) => [...s, pretty(m.prediction.label)].slice(-10));
    }
  }

  function draw(lm) {
    const cv = overlayRef.current, v = videoRef.current;
    if (!cv || !v) return;
    cv.width = v.videoWidth; cv.height = v.videoHeight;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, cv.width, cv.height);
    [lm.left, lm.right].forEach((h) => {
      if (!h) return;
      g.strokeStyle = "#7c4dff"; g.lineWidth = 3;
      HAND_LINES.forEach(([a, b]) => {
        g.beginPath(); g.moveTo(h[a][0] * cv.width, h[a][1] * cv.height);
        g.lineTo(h[b][0] * cv.width, h[b][1] * cv.height); g.stroke();
      });
      g.fillStyle = "#00e5ff";
      h.forEach(([x, y]) => { g.beginPath(); g.arc(x * cv.width, y * cv.height, 4, 0, 7); g.fill(); });
    });
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f2ff", py: 4 }}>
      <Container maxWidth="lg">
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <Button startIcon={<ArrowBackIcon />} href="#/">Back to Home</Button>
          <Typography variant="h5" fontWeight={700}>Sign to Text</Typography>
          <Box width={120} />
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
          <Paper sx={{ p: 2, flex: 3 }}>
            {/* video + overlay are mirrored together so it feels like a mirror */}
            <Box sx={{ position: "relative", bgcolor: "#111", borderRadius: 3, overflow: "hidden",
              aspectRatio: "4/3", transform: "scaleX(-1)" }}>
              <video ref={videoRef} muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <canvas ref={overlayRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 2 }}>
              {running
                ? <Button variant="contained" color="error" startIcon={<VideocamOffIcon />} onClick={stop}>Stop Camera</Button>
                : <Button variant="contained" startIcon={<VideocamIcon />} onClick={start}>Start Camera</Button>}
              <Chip label={running ? "Connected" : "Camera off"} color={running ? "success" : "default"} />
              <Chip label={info.hands ? "Hands detected" : "No hands"} color={info.hands ? "primary" : "default"} variant="outlined" />
            </Stack>
            {running && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  {info.recording ? `Recording sign… (${info.frames} frames)` : "Show a sign — lower your hands when done"}
                </Typography>
                <LinearProgress variant={info.recording ? "indeterminate" : "determinate"} value={0} sx={{ mt: 0.5 }} />
              </Box>
            )}
          </Paper>

          <Stack spacing={3} sx={{ flex: 2 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary">Predicted sign</Typography>
              <Typography sx={{ fontSize: 44, fontWeight: 700, color: pred?.accepted ? "primary.main" : "text.disabled" }}>
                {pred ? (pred.accepted ? pretty(pred.label) : "Not sure") : "—"}
              </Typography>
              {pred && (
                <Typography variant="body2" color="text.secondary">
                  Confidence: {(pred.confidence * 100).toFixed(0)}% ({pretty(pred.label)})
                </Typography>
              )}
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="overline" color="text.secondary">Text output</Typography>
                <Button size="small" onClick={() => { setSentence([]); setPred(null); }}>Clear</Button>
              </Stack>
              <Typography sx={{ fontSize: 24, minHeight: 36 }}>{sentence.join(" ") || "…"}</Typography>
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary">Supported signs</Typography>
              <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                {signs.length ? signs.map((s) => <Chip key={s} label={pretty(s)} color="primary" variant="outlined" />)
                  : <Typography variant="body2" color="text.secondary">Start the backend to load the list.</Typography>}
              </Stack>
            </Paper>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
