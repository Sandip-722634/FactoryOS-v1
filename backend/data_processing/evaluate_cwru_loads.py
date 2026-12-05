from pathlib import Path

import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, balanced_accuracy_score, f1_score, classification_report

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

    results = []
    all_predictions = []

    for held_out_load in [0, 1, 2, 3]:
        train = df[df.load_hp != held_out_load].copy()
        test = df[df.load_hp == held_out_load].copy()

        model = RandomForestClassifier(
            n_estimators=500,
            max_features="sqrt",
            min_samples_leaf=2,
            class_weight="balanced_subsample",
            random_state=42,
            n_jobs=-1
        )

        model.fit(train[features], train["condition"])
        predictions = model.predict(test[features])

        accuracy = accuracy_score(test["condition"], predictions)
        balanced = balanced_accuracy_score(test["condition"], predictions)
        macro_f1 = f1_score(
            test["condition"], predictions, average="macro"
        )

        results.append({
            "held_out_load_hp": held_out_load,
            "train_recordings": train.recording_id.nunique(),
            "test_recordings": test.recording_id.nunique(),
            "test_windows": len(test),
            "accuracy": accuracy,
            "balanced_accuracy": balanced,
            "macro_f1": macro_f1
        })

        output = test[
            ["source_file", "recording_id", "condition",
             "load_hp", "window_index"]
        ].copy()

        output["predicted_condition"] = predictions
        output["held_out_load_hp"] = held_out_load
        all_predictions.append(output)

        print(f"\n===== HELD-OUT LOAD: {held_out_load} HP =====")
        print("Training recordings:", train.recording_id.nunique())
        print("Testing recordings:", test.recording_id.nunique())
        print("Test windows:", len(test))
        print("Accuracy:", round(accuracy, 4))
        print("Balanced accuracy:", round(balanced, 4))
        print("Macro F1:", round(macro_f1, 4))
        print("\nClassification report:")
        print(classification_report(
            test["condition"],
            predictions,
            zero_division=0
        ))

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    metrics = pd.DataFrame(results)
    metrics.to_csv(OUTPUT_DIR / "load_wise_evaluation.csv", index=False)

    pd.concat(all_predictions, ignore_index=True).to_csv(
        OUTPUT_DIR / "load_wise_predictions.csv",
        index=False
    )

    print("\n===== FINAL LOAD-WISE RESULTS =====")
    print(metrics.to_string(index=False))
    print("\nMean balanced accuracy:",
          round(metrics.balanced_accuracy.mean(), 4))
    print("\nEvaluation files saved in:", OUTPUT_DIR)


if __name__ == "__main__":
    main()
