from pathlib import Path
from datetime import datetime, timezone

import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier

DATA_FILE = Path("data/processed/cwru/cwru_features_16_recordings.csv")
OUTPUT_DIR = Path("backend/models/cwru")
MODEL_FILE = OUTPUT_DIR / "bearing_fault_rf_final.joblib"

METADATA_COLUMNS = [
    "source_file",
    "recording_id",
    "condition",
    "load_hp",
    "rpm",
    "window_index",
    "start_sample",
    "end_sample",
    "sampling_rate_hz",
]

def main():
    df = pd.read_csv(DATA_FILE)

    feature_columns = [
        column for column in df.columns
        if column not in METADATA_COLUMNS
    ]

    X = df[feature_columns]
    y = df["condition"]

    model = RandomForestClassifier(
        n_estimators=500,
        max_features="sqrt",
        min_samples_leaf=2,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X, y)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    artifact = {
        "model": model,
        "feature_columns": feature_columns,
        "classes": list(model.classes_),
        "sampling_rate_hz": 12000,
        "window_size": 12000,
        "hop_size": 6000,
        "window_duration_seconds": 1.0,
        "dataset": "CWRU Bearing Dataset",
        "recordings_used": sorted(
            df["recording_id"].unique().tolist()
        ),
        "training_windows": len(df),
        "algorithm": "RandomForestClassifier",
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "validation_reference": (
            "See grouped_cross_validation.csv. "
            "Training on all recordings is not independent validation."
        ),
    }

    joblib.dump(artifact, MODEL_FILE)

    print("\nFINAL CWRU MODEL SAVED")
    print("Model:", MODEL_FILE)
    print("Training windows:", len(X))
    print("Recordings:", df["recording_id"].nunique())
    print("Features:", len(feature_columns))
    print("Classes:", list(model.classes_))
    print("\nTraining class distribution:")
    print(y.value_counts().to_string())
    print("\nModel artifact created successfully.")

if __name__ == "__main__":
    main()
