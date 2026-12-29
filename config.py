"""Shared settings for the ISL Sign-to-Text prototype."""
from pathlib import Path

ROOT = Path(__file__).parent
DATASET_DIR = ROOT / "dataset"          # dataset/<sign>/*.mp4
DATA_DIR = ROOT / "data"                # extracted landmark sequences
MODEL_DIR = ROOT / "models"             # trained model
DATA_FILE = DATA_DIR / "landmarks.npz"
MODEL_FILE = MODEL_DIR / "isl_bilstm.pt"

# The 5 signs to recognise. Names must match folder names in the
# Angirekula/isl-isolated-40words dataset. You can swap in any of the 40:
# brother, come, drink, eat, father, food, friend, go, goodbye, he, hello,
# help, home, hospital, market, me, mother, no, okay, please, read, school,
# she, sister, sit, sorry, stand, stop, student, tea, teacher, thank_you,
# today, water, what, when, where, write, yes, you
SIGNS = ["hello", "thank_you", "please", "yes", "no"]

VIDEO_EXTS = {".mp4", ".avi", ".mov", ".mkv", ".webm"}

SEQ_LEN = 30                    # every sign is resampled to 30 time-steps
POSE_IDX = [11, 12, 13, 14, 15, 16]   # shoulders, elbows, wrists
POSE_DIM = len(POSE_IDX) * 3    # 18
HAND_DIM = 21 * 3               # 63
FEATURE_DIM = POSE_DIM + 2 * HAND_DIM   # 144  -> [pose | left hand | right hand]

# Real-time segmentation / prediction
MISS_LIMIT = 8          # frames without hands that end a sign
MIN_FRAMES = 12         # ignore very short motions
MAX_FRAMES = 90         # force a prediction after ~3 s
COOLDOWN_FRAMES = 15
CONF_THRESH = 0.60
