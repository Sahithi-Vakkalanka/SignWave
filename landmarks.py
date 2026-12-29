"""MediaPipe Holistic landmark extraction + feature engineering."""
import cv2
import numpy as np
import mediapipe as mp

from config import POSE_IDX, POSE_DIM, HAND_DIM, FEATURE_DIM, SEQ_LEN

mp_holistic = mp.solutions.holistic
mp_draw = mp.solutions.drawing_utils
mp_styles = mp.solutions.drawing_styles


class LandmarkExtractor:
    def __init__(self):
        self.model = mp_holistic.Holistic(
            static_image_mode=False,
            model_complexity=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    def process(self, bgr_frame):
        rgb = cv2.cvtColor(bgr_frame, cv2.COLOR_BGR2RGB)
        rgb.flags.writeable = False
        return self.model.process(rgb)

    def close(self):
        self.model.close()


def _hand_features(lms):
    """Wrist-relative, size-normalised hand shape (63 values)."""
    if lms is None:
        return np.zeros(HAND_DIM, np.float32), False
    pts = np.array([[p.x, p.y, p.z] for p in lms.landmark], np.float32)
    pts -= pts[0]                                   # wrist at origin
    scale = np.linalg.norm(pts[9]) + 1e-6           # wrist -> middle-finger base
    return (pts / scale).flatten(), True


def _pose_features(lms):
    """Upper-body pose normalised by shoulder centre / width (18 values).
    This encodes WHERE the hands are relative to the body."""
    if lms is None:
        return np.zeros(POSE_DIM, np.float32)
    pts = np.array([[lms.landmark[i].x, lms.landmark[i].y, 0.0] for i in POSE_IDX],
                   np.float32)
    center = (pts[0] + pts[1]) / 2.0
    width = np.linalg.norm(pts[0, :2] - pts[1, :2]) + 1e-6
    return ((pts - center) / width).flatten()


def extract_features(results):
    """Return (feature_vector[144], hands_visible)."""
    left, l_ok = _hand_features(results.left_hand_landmarks)
    right, r_ok = _hand_features(results.right_hand_landmarks)
    pose = _pose_features(results.pose_landmarks)
    return np.concatenate([pose, left, right]).astype(np.float32), (l_ok or r_ok)


def draw_landmarks(frame, results):
    mp_draw.draw_landmarks(frame, results.pose_landmarks, mp_holistic.POSE_CONNECTIONS)
    mp_draw.draw_landmarks(
        frame, results.left_hand_landmarks, mp_holistic.HAND_CONNECTIONS,
        mp_styles.get_default_hand_landmarks_style(),
        mp_styles.get_default_hand_connections_style())
    mp_draw.draw_landmarks(
        frame, results.right_hand_landmarks, mp_holistic.HAND_CONNECTIONS,
        mp_styles.get_default_hand_landmarks_style(),
        mp_styles.get_default_hand_connections_style())


def resample(seq, n=SEQ_LEN):
    """Linearly pick n frames from a (T, F) sequence."""
    seq = np.asarray(seq, np.float32)
    idx = np.linspace(0, len(seq) - 1, n).round().astype(int)
    return seq[idx]


def mirror(seq):
    """Swap left/right and flip x. Used as augmentation so the model works for
    both left- and right-handed signers / mirrored videos. seq: (T, 144)."""
    T = seq.shape[0]
    pose = seq[:, :POSE_DIM].reshape(T, 6, 3)
    lh = seq[:, POSE_DIM:POSE_DIM + HAND_DIM].reshape(T, 21, 3)
    rh = seq[:, POSE_DIM + HAND_DIM:].reshape(T, 21, 3)
    pose = pose[:, [1, 0, 3, 2, 5, 4]].copy()       # L<->R shoulders/elbows/wrists
    pose[..., 0] *= -1
    new_l = rh.copy(); new_l[..., 0] *= -1
    new_r = lh.copy(); new_r[..., 0] *= -1
    return np.concatenate(
        [pose.reshape(T, -1), new_l.reshape(T, -1), new_r.reshape(T, -1)], axis=1)
