"""Videos -> MediaPipe landmark sequences (data/landmarks.npz)."""
import cv2
import numpy as np
from tqdm import tqdm

from config import (SIGNS, DATASET_DIR, DATA_DIR, DATA_FILE, VIDEO_EXTS, SEQ_LEN)
from landmarks import LandmarkExtractor, extract_features, resample


def video_to_sequence(path):
    cap = cv2.VideoCapture(str(path))
    ext = LandmarkExtractor()          # fresh tracker for every clip
    feats, vis = [], []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        h, w = frame.shape[:2]
        if w > 640:
            frame = cv2.resize(frame, (640, int(h * 640 / w)))
        f, v = extract_features(ext.process(frame))
        feats.append(f); vis.append(v)
    cap.release(); ext.close()
    if not any(vis):
        return None
    # trim leading/trailing frames without hands (matches real-time behaviour)
    first = vis.index(True)
    last = len(vis) - 1 - vis[::-1].index(True)
    seq = np.array(feats[first:last + 1])
    return resample(seq, SEQ_LEN) if len(seq) >= 5 else None


if __name__ == "__main__":
    X, y, skipped = [], [], 0
    for label, sign in enumerate(SIGNS):
        files = sorted(p for p in (DATASET_DIR / sign).rglob("*")
                       if p.suffix.lower() in VIDEO_EXTS)
        if not files:
            print(f"[!] No videos found for '{sign}' in {DATASET_DIR / sign}")
        for p in tqdm(files, desc=sign):
            seq = video_to_sequence(p)
            if seq is None:
                skipped += 1; continue
            X.append(seq); y.append(label)
    if not X:
        raise SystemExit("No data extracted. Run download_dataset.py first.")
    DATA_DIR.mkdir(exist_ok=True)
    np.savez_compressed(DATA_FILE, X=np.array(X, np.float32),
                        y=np.array(y, np.int64), classes=np.array(SIGNS))
    print(f"Saved {len(X)} sequences ({skipped} skipped) -> {DATA_FILE}")
    print("Per class:", {SIGNS[i]: int((np.array(y) == i).sum()) for i in range(len(SIGNS))})
