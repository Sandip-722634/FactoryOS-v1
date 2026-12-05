
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest

# --------------------------------------------------
# FACTORYOS - MODE-SPECIFIC ANOMALY DETECTION
# --------------------------------------------------

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

MODEL_DIR.mkdir(parents=True, exist_ok=True)

TRAIN_FILE = DATA_DIR / "metropt3_train_february.csv"
TEST_FILE = DATA_DIR / "metropt3_test_march_september.csv"

OUTPUT_FILE = MODEL_DIR / "metropt3_mode_predictions.csv"
ARTIFACT_FILE = MODEL_DIR / "metropt3_mode_models.joblib"
REPORT_FILE = MODEL_DIR / "metropt3_mode_event_report.csv"

RANDOM_STATE = 42
N_ESTIMATORS = 300
TRAINING_THRESHOLD_PERCENTILE = 1.0

SENSORS = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Reservoirs", "Oil_temperature", "Motor_current"
]

STATE_SIGNALS = [
    "DV_eletric", "Towers", "MPG", "LPS",
    "Pressure_switch", "Oil_level", "Caudal_impulses"
]

# COMP is used to select the model, not as a model feature.
FEATURE_COLUMNS = (
    [
        f"{sensor}_{stat}"
        for sensor in SENSORS
        for stat in ["mean", "std", "min", "max"]
    ]
    +
    [
        f"{state}_{stat}"
        for state in STATE_SIGNALS
        for stat in ["mean", "last"]
    ]
)


def main():

    print("=" * 70)
    print("FACTORYOS - MODE-SPECIFIC METROPT-3 TRAINING")
    print("=" * 70)

    # 1. Load datasets
    train = pd.read_csv(TRAIN_FILE)
    test = pd.read_csv(TEST_FILE)

    train["COMP_last"] = pd.to_numeric(
        train["COMP_last"], errors="coerce"
    )

    test["COMP_last"] = pd.to_numeric(
        test["COMP_last"], errors="coerce"
    )

    if train["COMP_last"].isna().any():
        raise ValueError("Invalid COMP state in training data.")

    if test["COMP_last"].isna().any():
        raise ValueError("Invalid COMP state in testing data.")

    for col in FEATURE_COLUMNS:
        if col not in train.columns or col not in test.columns:
            raise ValueError(f"Missing feature: {col}")

    if not set(train["COMP_last"].unique()).issubset({0, 1}):
        raise ValueError("Unexpected COMP values in training data.")

    if not set(test["COMP_last"].unique()).issubset({0, 1}):
        raise ValueError("Unexpected COMP values in test data.")

    models = {}
    predictions = []

    print("\n1. OPERATING-MODE COUNTS")

    for mode in [0, 1]:

        train_mode = train[train["COMP_last"] == mode].copy()
        test_mode = test[test["COMP_last"] == mode].copy()

        print(
            f"COMP={mode}: "
            f"train={len(train_mode)}, "
            f"test={len(test_mode)}"
        )

        if len(train_mode) < 100:
            raise ValueError(
                f"Insufficient training samples for COMP={mode}"
            )

        if len(test_mode) == 0:
            print(f"No test records for COMP={mode}; skipping.")
            continue

        X_train = train_mode[FEATURE_COLUMNS].astype(float)
        X_test = test_mode[FEATURE_COLUMNS].astype(float)

        if not np.isfinite(X_train.to_numpy()).all():
            raise ValueError(
                f"Invalid training features for COMP={mode}"
            )

        if not np.isfinite(X_test.to_numpy()).all():
            raise ValueError(
                f"Invalid test features for COMP={mode}"
            )

        # 2. Train independent Isolation Forest
        print(f"\n2. Training model for COMP={mode}")

        model = IsolationForest(
            n_estimators=N_ESTIMATORS,
            max_samples="auto",
            contamination="auto",
            random_state=RANDOM_STATE,
            n_jobs=-1
        )

        model.fit(X_train)

        # 3. Calibrate threshold using this mode's training scores
        training_scores = model.decision_function(X_train)

        threshold = float(
            np.percentile(
                training_scores,
                TRAINING_THRESHOLD_PERCENTILE
            )
        )

        # 4. Score corresponding test mode
        test_scores = model.decision_function(X_test)

        anomalies = (test_scores < threshold).astype(int)

        mode_result = test_mode[
            ["timestamp", "event_label", "event_name"]
        ].copy()

        mode_result["COMP_mode"] = mode
        mode_result["anomaly_score"] = test_scores
        mode_result["is_anomaly"] = anomalies

        predictions.append(mode_result)

        models[mode] = {
            "model": model,
            "threshold": threshold,
            "feature_columns": FEATURE_COLUMNS,
            "training_records": len(train_mode),
            "training_score_min": float(training_scores.min()),
            "training_score_max": float(training_scores.max()),
            "training_anomaly_rate_percent": float(
                (training_scores < threshold).mean() * 100
            )
        }

        print("Threshold:", threshold)
        print(
            "Training anomaly rate:",
            round(
                models[mode]["training_anomaly_rate_percent"],
                3
            ),
            "%"
        )
        print(
            "Test anomaly rate:",
            round(anomalies.mean() * 100, 3),
            "%"
        )

    # 5. Combine predictions
    print("\n3. COMBINING MODEL PREDICTIONS")

    if not predictions:
        raise ValueError("No mode predictions were generated.")

    results = pd.concat(
        predictions,
        ignore_index=True
    ).sort_values("timestamp")

    results.to_csv(OUTPUT_FILE, index=False)

    # 6. Event evaluation
    print("\n4. REPORTED EVENT EVALUATION")

    report = results.groupby("event_name").agg(
        total_minutes=("is_anomaly", "size"),
        anomaly_minutes=("is_anomaly", "sum")
    )

    report["anomaly_rate_percent"] = (
        report["anomaly_minutes"] /
        report["total_minutes"] * 100
    )

    print(report.round(3).to_string())

    report.to_csv(REPORT_FILE)

    # 7. Operating-mode evaluation
    print("\n5. ANOMALY RATE BY OPERATING MODE")

    mode_report = results.groupby("COMP_mode").agg(
        total_minutes=("is_anomaly", "size"),
        anomaly_minutes=("is_anomaly", "sum")
    )

    mode_report["anomaly_rate_percent"] = (
        mode_report["anomaly_minutes"] /
        mode_report["total_minutes"] * 100
    )

    print(mode_report.round(3).to_string())

    # 8. Save artifacts
    artifact = {
        "models": models,
        "feature_columns": FEATURE_COLUMNS,
        "algorithm": "Mode-specific Isolation Forest",
        "mode_column": "COMP_last",
        "threshold_percentile": TRAINING_THRESHOLD_PERCENTILE,
        "training_period": "February 2020",
        "test_period": "March-September 2020"
    }

    joblib.dump(artifact, ARTIFACT_FILE)

    print("\n6. SAVED OUTPUTS")
    print(ARTIFACT_FILE)
    print(OUTPUT_FILE)
    print(REPORT_FILE)

    print("\nMODE-SPECIFIC TRAINING COMPLETED")


if __name__ == "__main__":
    main()
