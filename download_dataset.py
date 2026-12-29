"""Download ONLY the selected signs from the Hugging Face ISL dataset."""
from huggingface_hub import snapshot_download
from config import SIGNS, DATASET_DIR

REPO = "Angirekula/isl-isolated-40words"

if __name__ == "__main__":
    patterns = [f"{s}/*.mp4" for s in SIGNS]
    print(f"Downloading {SIGNS} from {REPO} ...")
    snapshot_download(repo_id=REPO, repo_type="dataset",
                      allow_patterns=patterns, local_dir=str(DATASET_DIR))
    for s in SIGNS:
        n = len(list((DATASET_DIR / s).glob("*.mp4")))
        print(f"  {s}: {n} videos")
    print("Done ->", DATASET_DIR)
