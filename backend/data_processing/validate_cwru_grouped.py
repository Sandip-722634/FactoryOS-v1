from pathlib import Path

import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, balanced_accuracy_score, f1_score
from sklearn.model_selection import StratifiedGroupKFold

DATA_FILE = Path("data/processed/cwru/cwru_features_16_recordings.csv")
OUTPUT_DIR = Path("backend/models/cwru")

METADATA = [
    "source_file", "recording_id", "condition",
    "load_hp", "rpm", "window_index",
    "start_sample", "end_sample", "sampling_rate_hz"
]

def main():
    df = pd.read_csv(DATA_FILE)

    features = [c for c in df.columns if c not in METADATA]

    X = df[features]
    y = df["condition"]
    groups = df["recording_id"]

    cv = StratifiedGroupKFold(
        n_splits=4,
        shuffle=True,
        random_state=42
    )

    results = []
    predictions_all = []

    for fold, (train_idx, test_idx) in enumerate(
        cv.split(X, y, groups), start=1
    ):
        X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
        y_train, y_test = y.iloc[train_idx], y.iloc[test_idx]

        train_groups = groups.iloc[train_idx]
        test_groups = groups.iloc[test_idx]

        assert set(train_groups).isdisjoint(set(test_groups))

        model = RandomForestClassifier(
            n_estimators=500,
            max_features="sqrt",
            min_samples_leaf=2,
            class_weight="balanced_subsample",
            random_state=42,
            n_jobs=-1
        )

        model.fit(X_train, y_train)
        predicted = model.predict(X_test)

        accuracy = accuracy_score(y_test, predicted)
        balanced = balanced_accuracy_score(y_test, predicted)
        macro_f1 = f1_score(y_test, predicted, average="macro")

        results.append({
            "fold": fold,
            "train_recordings": train_groups.nunique(),
            "test_recordings": test_groups.nunique(),
            "test_windows": len(test_idx),
            "accuracy": accuracy,
            "balanced_accuracy": balanced,
            "macro_f1": macro_f1
        })

        output = df.iloc[test_idx][
            ["source_file", "recording_id", "condition", "load_hp"]
        ].copy()

        output["fold"] = fold
        output["predicted_condition"] = predicted
        predictions_all.append(output)

        print(f"\nFOLD {fold}")
        print("Training recordings:", train_groups.nunique())
        print("Testing recordings:", test_groups.nunique())
        print("Accuracy:", round(accuracy, 4))
        print("Balanced accuracy:", round(balanced, 4))
        print("Macro F1:", round(macro_f1, 4))

    metrics = pd.DataFrame(results)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    metrics.to_csv(
        OUTPUT_DIR / "grouped_cross_validation.csv",
        index=False
    )

    pd.concat(predictions_all).to_csv(
        OUTPUT_DIR / "grouped_cv_predictions.csv",
        index=False
    )

    print("\n===== FOUR-FOLD GROUPED VALIDATION =====")
    print(metrics.to_string(index=False))

    print("\nMEAN SCORES")
    for column in ["accuracy", "balanced_accuracy", "macro_f1"]:
        print(
            column,
            "mean =", round(metrics[column].mean(), 4),
            "std =", round(metrics[column].std(), 4)
        )

    print("\nSaved results:", OUTPUT_DIR)


if __name__ == "__main__":
    main()
