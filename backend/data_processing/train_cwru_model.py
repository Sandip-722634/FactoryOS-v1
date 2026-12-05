from pathlib import Path

import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)

DATA_FILE = Path("data/processed/cwru/cwru_features_16_recordings.csv")
MODEL_DIR = Path("backend/models/cwru")
MODEL_FILE = MODEL_DIR / "bearing_fault_rf.joblib"
PREDICTIONS_FILE = MODEL_DIR / "test_predictions.csv"

TARGET = "condition"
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
    if not DATA_FILE.exists():
        raise FileNotFoundError(DATA_FILE)

    df = pd.read_csv(DATA_FILE)

    # Hold out every 3 HP recording for testing.
    train_df = df[df["load_hp"].isin([0, 1, 2])].copy()
    test_df = df[df["load_hp"] == 3].copy()

    feature_columns = [
        col for col in df.columns
        if col not in METADATA_COLUMNS
    ]

    X_train = train_df[feature_columns]
    y_train = train_df[TARGET]

    X_test = test_df[feature_columns]
    y_test = test_df[TARGET]

    if set(y_train.unique()) != set(y_test.unique()):
        raise ValueError("Training and test classes do not match.")

    model = RandomForestClassifier(
        n_estimators=500,
        max_features="sqrt",
        min_samples_leaf=2,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print("\n========== CWRU BEARING FAULT MODEL ==========")
    print("Algorithm: Random Forest")
    print("Training loads: 0, 1, 2 HP")
    print("Testing load: 3 HP")
    print("Training windows:", len(X_train))
    print("Testing windows:", len(X_test))
    print("Training recordings:", train_df["recording_id"].nunique())
    print("Testing recordings:", test_df["recording_id"].nunique())

    print("\nAccuracy:", round(accuracy_score(y_test, predictions), 4))
    print(
        "Balanced accuracy:",
        round(balanced_accuracy_score(y_test, predictions), 4)
    )
    print(
        "Macro F1:",
        round(f1_score(y_test, predictions, average="macro"), 4)
    )

    print("\nClassification report:")
    print(
        classification_report(
            y_test,
            predictions,
            labels=["Normal", "Inner_Race", "Ball", "Outer_Race"],
            zero_division=0,
        )
    )

    print("Confusion matrix:")
    print(
        confusion_matrix(
            y_test,
            predictions,
            labels=["Normal", "Inner_Race", "Ball", "Outer_Race"],
        )
    )

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    joblib.dump(
        {
            "model": model,
            "feature_columns": feature_columns,
            "classes": list(model.classes_),
            "test_load_hp": 3,
        },
        MODEL_FILE,
    )

    results = test_df[
        ["source_file", "recording_id", "condition", "load_hp", "window_index"]
    ].copy()

    results["predicted_condition"] = predictions
    results.to_csv(PREDICTIONS_FILE, index=False)

    print("\nSaved model:", MODEL_FILE)
    print("Saved predictions:", PREDICTIONS_FILE)
    print("\nExperiment completed.")

if __name__ == "__main__":
    main()
