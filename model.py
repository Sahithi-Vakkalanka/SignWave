import torch
import torch.nn as nn
from config import FEATURE_DIM


class SignBiLSTM(nn.Module):
    def __init__(self, num_classes, input_dim=FEATURE_DIM, hidden=128, layers=2, dropout=0.3):
        super().__init__()
        self.norm = nn.LayerNorm(input_dim)
        self.lstm = nn.LSTM(input_dim, hidden, num_layers=layers, batch_first=True,
                            bidirectional=True, dropout=dropout)
        self.head = nn.Sequential(
            nn.Dropout(dropout),
            nn.Linear(hidden * 2 * 2, 128), nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(128, num_classes))

    def forward(self, x):                       # x: (B, T, F)
        out, _ = self.lstm(self.norm(x))
        pooled = torch.cat([out.mean(dim=1), out.max(dim=1).values], dim=1)
        return self.head(pooled)
