"""Train a BiLSTM on the extracted landmark sequences."""
import numpy as np
import torch
import torch.nn as nn
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

from config import DATA_FILE, MODEL_DIR, MODEL_FILE, FEATURE_DIM
from landmarks import mirror
from model import SignBiLSTM

EPOCHS, BATCH, LR = 80, 16, 1e-3
rng = np.random.default_rng(0)


def augment(seq):
    s = seq.copy()
    if rng.random() < 0.5:
        s = mirror(s)
    s = s * rng.uniform(0.9, 1.1)                                  # scale
    s = s + rng.normal(0, 0.01, s.shape).astype(np.float32)        # jitter
    shift = rng.integers(-2, 3)                                    # small time shift
    return np.roll(s, shift, axis=0).astype(np.float32)


def batches(X, y, train):
    idx = rng.permutation(len(X)) if train else np.arange(len(X))
    for i in range(0, len(X), BATCH):
        b = idx[i:i + BATCH]
        xb = np.stack([augment(X[j]) if train else X[j] for j in b])
        yield torch.from_numpy(xb), torch.from_numpy(y[b])


if __name__ == "__main__":
    d = np.load(DATA_FILE)
    X, y, classes = d["X"], d["y"], [str(c) for c in d["classes"]]
    print("Data:", X.shape, "classes:", classes)

    Xtr, Xva, ytr, yva = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    torch.manual_seed(0)
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    model = SignBiLSTM(len(classes)).to(dev)
    opt = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, EPOCHS)
    loss_fn = nn.CrossEntropyLoss(label_smoothing=0.05)

    best, best_state = 0.0, None
    for ep in range(1, EPOCHS + 1):
        model.train(); tot = 0
        for xb, yb in batches(Xtr, ytr, True):
            xb, yb = xb.to(dev), yb.to(dev)
            opt.zero_grad(); loss = loss_fn(model(xb), yb); loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0); opt.step()
            tot += loss.item() * len(xb)
        sched.step()

        model.eval(); preds = []
        with torch.no_grad():
            for xb, _ in batches(Xva, yva, False):
                preds.append(model(xb.to(dev)).argmax(1).cpu().numpy())
        preds = np.concatenate(preds); acc = (preds == yva).mean()
        if acc >= best:
            best = acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        if ep % 5 == 0 or ep == 1:
            print(f"epoch {ep:3d}  loss {tot/len(Xtr):.4f}  val_acc {acc:.3f}")

    model.load_state_dict(best_state); model.eval()
    with torch.no_grad():
        preds = np.concatenate([model(xb.to(dev)).argmax(1).cpu().numpy()
                                for xb, _ in batches(Xva, yva, False)])
    print(classification_report(yva, preds, target_names=classes, zero_division=0))

    MODEL_DIR.mkdir(exist_ok=True)
    torch.save({"state_dict": best_state, "classes": classes}, MODEL_FILE)
    print(f"Best val acc {best:.3f}. Saved -> {MODEL_FILE}")
