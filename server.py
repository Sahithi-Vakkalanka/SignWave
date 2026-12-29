"""SignWave backend (FastAPI + WebSockets).

The browser streams webcam frames (JPEG) to /ws/sign-to-text. For each frame we:
MediaPipe -> landmarks -> segment a sign -> BiLSTM -> send JSON back.

Run:  uvicorn server:app --port 8000
"""
import asyncio

import cv2
import numpy as np
import torch
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from config import (MODEL_FILE, SEQ_LEN, MISS_LIMIT, MIN_FRAMES, MAX_FRAMES,
                    COOLDOWN_FRAMES, CONF_THRESH)
from landmarks import LandmarkExtractor, extract_features, resample
from model import SignBiLSTM

if not MODEL_FILE.exists():
    raise SystemExit(f"Trained model not found at {MODEL_FILE}. Run train.py first.")

ckpt = torch.load(MODEL_FILE, map_location="cpu")
classes = ckpt["classes"]
model = SignBiLSTM(len(classes))
model.load_state_dict(ckpt["state_dict"])
model.eval()

app = FastAPI(title="SignWave API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/api/signs")
def signs():
    return {"signs": classes}


class Segmenter:
    """Same start/stop-on-hands logic as realtime.py, one instance per connection."""

    def __init__(self):
        self.buf, self.miss, self.cool = [], 0, 0

    def update(self, feat, hands):
        if self.cool > 0:
            self.cool -= 1
            return None
        if hands:
            self.buf.append(feat); self.miss = 0
        elif self.buf:
            self.buf.append(feat); self.miss += 1
        if (self.buf and self.miss >= MISS_LIMIT) or len(self.buf) >= MAX_FRAMES:
            seq = self.buf[:-self.miss] if self.miss else self.buf
            self.buf, self.miss = [], 0
            if len(seq) >= MIN_FRAMES:
                self.cool = COOLDOWN_FRAMES
                return seq
        return None


@torch.no_grad()
def predict(seq):
    x = torch.from_numpy(resample(seq, SEQ_LEN)).unsqueeze(0)
    p = torch.softmax(model(x), dim=1)[0].numpy()
    i = int(p.argmax())
    return classes[i], float(p[i])


def pts(lms):
    return None if lms is None else [[round(p.x, 4), round(p.y, 4)] for p in lms.landmark]


def step(ext, seg, frame):
    res = ext.process(frame)
    feat, hands = extract_features(res)
    seq = seg.update(feat, hands)
    out = {
        "hands": hands,
        "recording": len(seg.buf) > 0,
        "frames": len(seg.buf),
        "landmarks": {"left": pts(res.left_hand_landmarks), "right": pts(res.right_hand_landmarks)},
        "prediction": None,
    }
    if seq is not None:
        name, conf = predict(seq)
        out["prediction"] = {"label": name, "confidence": round(conf, 3),
                             "accepted": conf >= CONF_THRESH}
    return out


@app.websocket("/ws/sign-to-text")
async def sign_to_text(ws: WebSocket):
    await ws.accept()
    ext, seg = LandmarkExtractor(), Segmenter()
    try:
        while True:
            data = await ws.receive_bytes()
            frame = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
            if frame is None:
                continue
            await ws.send_json(await asyncio.to_thread(step, ext, seg, frame))
    except WebSocketDisconnect:
        pass
    finally:
        ext.close()
