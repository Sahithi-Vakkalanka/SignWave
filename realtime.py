"""Real-time ISL sign-to-text from the webcam (OpenCV window, no frontend).

Keys:  q = quit    c = clear sentence
"""
import cv2
import numpy as np
import torch

from config import (MODEL_FILE, SEQ_LEN, MISS_LIMIT, MIN_FRAMES, MAX_FRAMES,
                    COOLDOWN_FRAMES, CONF_THRESH)
from landmarks import LandmarkExtractor, extract_features, draw_landmarks, resample
from model import SignBiLSTM


def load_model():
    ckpt = torch.load(MODEL_FILE, map_location="cpu")
    classes = ckpt["classes"]
    m = SignBiLSTM(len(classes))
    m.load_state_dict(ckpt["state_dict"]); m.eval()
    return m, classes


@torch.no_grad()
def predict(model, classes, frames):
    x = torch.from_numpy(resample(frames, SEQ_LEN)).unsqueeze(0)
    probs = torch.softmax(model(x), dim=1)[0].numpy()
    i = int(probs.argmax())
    return classes[i], float(probs[i]), probs


def put(img, text, org, scale=0.8, color=(255, 255, 255), thick=2):
    cv2.putText(img, text, org, cv2.FONT_HERSHEY_SIMPLEX, scale, (0, 0, 0), thick + 3, cv2.LINE_AA)
    cv2.putText(img, text, org, cv2.FONT_HERSHEY_SIMPLEX, scale, color, thick, cv2.LINE_AA)


def main():
    model, classes = load_model()
    extractor = LandmarkExtractor()
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)      # CAP_DSHOW = faster start on Windows
    if not cap.isOpened():
        cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise SystemExit("Could not open webcam.")

    buf, miss, cooldown = [], 0, 0
    label, conf, sentence = "", 0.0, []

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        # Landmarks are computed on the UNflipped frame (same as dataset videos);
        # the picture is mirrored only for display.
        res = extractor.process(frame)
        feat, hands = extract_features(res)
        draw_landmarks(frame, res)
        view = cv2.flip(frame, 1)

        if cooldown > 0:
            cooldown -= 1
        else:
            if hands:
                buf.append(feat); miss = 0
            elif buf:
                buf.append(feat); miss += 1

            finished = (buf and miss >= MISS_LIMIT) or len(buf) >= MAX_FRAMES
            if finished:
                seq = buf[:-miss] if miss else buf          # drop trailing no-hand frames
                if len(seq) >= MIN_FRAMES:
                    name, c, _ = predict(model, classes, seq)
                    label, conf = (name, c) if c >= CONF_THRESH else ("(unknown)", c)
                    if c >= CONF_THRESH:
                        sentence.append(name.replace("_", " "))
                        sentence = sentence[-8:]
                    cooldown = COOLDOWN_FRAMES
                buf, miss = [], 0

        status = f"Recording... ({len(buf)})" if buf else "Show a sign"
        put(view, status, (10, 30), 0.7, (0, 255, 255))
        if label:
            put(view, f"Predicted: {label.replace('_', ' ')}  ({conf*100:.0f}%)", (10, 70), 0.9, (0, 255, 0))
        put(view, "Text: " + " ".join(sentence), (10, view.shape[0] - 20), 0.8)
        cv2.imshow("ISL Sign-to-Text", view)

        k = cv2.waitKey(1) & 0xFF
        if k == ord("q"):
            break
        if k == ord("c"):
            sentence, label = [], ""

    cap.release(); extractor.close(); cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
