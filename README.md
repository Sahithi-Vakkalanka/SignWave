# SignWave – Module 1 (Sign-to-Text) prototype

Webcam -> OpenCV -> MediaPipe Holistic (hand + upper-body landmarks)
-> BiLSTM (PyTorch) -> predicted text. No frontend, just an OpenCV window.

Signs (editable in `config.py`): hello, thank_you, please, yes, no
Dataset: https://huggingface.co/datasets/Angirekula/isl-isolated-40words

## Setup (Windows, VS Code terminal)
Use Python 3.10 or 3.11 (mediapipe 0.10.14 is not available for 3.13).

    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt

## Run (in order)
    python download_dataset.py     # fetches only the 5 chosen signs (videos)
    python extract_features.py     # videos -> landmark sequences (data/landmarks.npz)
    python train.py                # trains BiLSTM -> models/isl_bilstm.pt
    python realtime.py             # opens webcam; q = quit, c = clear text

## Using the Google Drive dataset too
Download its videos and drop them in `dataset/<sign>/` (folder name must equal
the sign name, e.g. `dataset/hello/`). `extract_features.py` picks up every
video found there, then re-run `train.py`.

## How it works
- landmarks.py: 144 features / frame = upper-body pose (body-relative hand
  position) + left hand + right hand (wrist-relative, size-normalised shape).
- extract_features.py: trims no-hand frames, resamples each clip to 30 steps.
- train.py: BiLSTM, augmentation (left/right mirror, noise, scale, time shift).
- realtime.py: starts recording when hands appear, ends after ~8 frames
  without hands, classifies the segment, shows the word if confidence >= 60%.

## Tips
- Sit ~1 m from the camera, good light, both shoulders visible.
- Lower hands out of frame between signs so the segment ends.
- Validation accuracy is from a random split; clips from the same signer can
  appear in both train and val, so real-world accuracy will be lower.
