
from pathlib import Path
import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest
from sklearn.metrics import confusion_matrix

# --------------------------------------------------
# FACTORYOS - METROPT-3 ANOMALY DETECTION
# --------------------------------------------------

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

MODEL_DIR.mkdir(parents=True, exist_ok=True)

TRAIN_FILE = DATA_DIR / "metropt3_train_february.csv"
TEST_FILE = DATA_DIR / "metropt3_test_march_september.csv"

MODEL_FILE = MODEL_DIR / "metropt3_isolation_forest.joblib"
PREDICTIONS_FILE = MODEL_DIR / "metropt3_test_predictions.csv"
EVENT_REPORT_FILE = MODEL_DIR / "metropt3_event_evaluation.csv"

RANDOM_STATE = 42
N_ESTIMATORS = 300

# --------------------------------------------------
# FEATURE SELECTION
# --------------------------------------------------

CONTINUOUS_SENSORS = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Reservoirs", "Oil_temperature", "Motor_current"
]

STATE_SIGNALS = [
    "COMP", "DV_eletric", "Towers", "MPG",
    "LPS", "Pressure_switch", "Oil_level",
    "Caudal_impulses"
]

FEATURE_COLUMNS = (
    [
        f"{sensor}_{stat}"
        for sensor in CONTINUOUS_SENSORS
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
    print("FACTORYOS - METROPT-3 ANOMALY MODEL TRAINING")
    print("=" * 70)

    # 1. Load datasets
    print("\n1. Loading processed datasets...")

    train = pd.read_csv(TRAIN_FILE)
    test = pd.read_csv(TEST_FILE)

    print("Training records:", len(train))
    print("Testing records:", len(test))

    # 2. Validate features
    print("\n2. Validating model features...")

    missing = [
        col for col in FEATURE_COLUMNS
        if col not in train.columns or col not in test.columns
    ]

    if missing:
        raise ValueError(f"Missing model features: {missing}")

    X_train = train[FEATURE_COLUMNS].astype(float)
    X_test = test[FEATURE_COLUMNS].astype(float)

    if not np.isfinite(X_train.to_numpy()).all():
        raise ValueError("Invalid values in training features.")

    if not np.isfinite(X_test.to_numpy()).all():
        raise ValueError("Invalid values in testing features.")

    print("Feature count:", len(FEATURE_COLUMNS))
    print("Training missing values:", X_train.isna().sum().sum())
    print("Testing missing values:", X_test.isna().sum().sum())

    # 3. Train Isolation Forest
    print("\n3. Training Isolation Forest...")

    model = IsolationForest(
        n_estimators=N_ESTIMATORS,
        max_samples="auto",
        contamination="auto",
        random_state=RANDOM_STATE,
        n_jobs=-1
    )

    model.fit(X_train)

    print("Model training completed.")

    # 4. Establish anomaly threshold using training data
    print("\n4. Calculating training anomaly threshold...")

    train_scores = model.decision_function(X_train)

    # Lower decision_function scores indicate greater anomaly.
    # The 1st percentile establishes a fixed threshold.
    threshold = float(np.percentile(train_scores, 1))

    print("Training score minimum:", train_scores.min())
    print("Training score maximum:", train_scores.max())
    print("Anomaly threshold:", threshold)

    train_anomalies = int((train_scores < threshold).sum())

    print("Training anomalies:", train_anomalies)
    print(
        "Training anomaly percentage:",
        round(100 * train_anomalies / len(train_scores), 3),
        "%"
    )

    # 5. Predict on chronological test dataset
    print("\n5. Evaluating chronological test data...")

    test_scores = model.decision_function(X_test)

    test_predictions = (test_scores < threshold).astype(int)

    results = test[
        ["timestamp", "event_label", "event_name"]
    ].copy()

    results["anomaly_score"] = test_scores
    results["is_anomaly"] = test_predictions

    results.to_csv(PREDICTIONS_FILE, index=False)

    # 6. Event-period evaluation
    print("\n6. Reported air-leak event evaluation...")

    event_rows = []

    for event_name in [
        "Air_Leak_1",
        "Air_Leak_2",
        "Air_Leak_3",
        "Air_Leak_4"
    ]:

        subset = results[
            results["event_name"] == event_name
        ]

        if len(subset) == 0:
            continue

        detected = int(subset["is_anomaly"].sum())

        detection_rate = (
            detected / len(subset) * 100
        )

        event_rows.append({
            "event_name": event_name,
            "total_minutes": len(subset),
            "anomaly_minutes": detected,
            "detection_rate_percent": detection_rate
        })

        print(
            f"{event_name}: "
            f"{detected}/{len(subset)} "
            f"({detection_rate:.2f}%)"
        )

    event_report = pd.DataFrame(event_rows)
    event_report.to_csv(EVENT_REPORT_FILE, index=False)

    # 7. Unreported-period anomaly rate
    print("\n7. Unreported-period analysis...")

    unreported = results[
        results["event_label"] == 0
    ]

    unreported_anomalies = int(
        unreported["is_anomaly"].sum()
    )

    unreported_rate = (
        unreported_anomalies / len(unreported) * 100
        if len(unreported) else 0
    )

    print("Unreported minutes:", len(unreported))
    print("Unreported anomaly minutes:", unreported_anomalies)
    print(
        "Unreported anomaly rate:",
        round(unreported_rate, 3),
        "%"
    )

    # 8. Save model artifact
    print("\n8. Saving trained model...")

    artifact = {
        "model": model,
        "feature_columns": FEATURE_COLUMNS,
        "threshold": threshold,
        "algorithm": "IsolationForest",
        "n_estimators": N_ESTIMATORS,
        "random_state": RANDOM_STATE,
        "training_records": len(train),
        "training_period": "February 2020",
        "test_period": "March-September 2020",
        "threshold_method": "1st percentile of training decision scores",
        "dataset": "MetroPT-3",
        "model_purpose": "Unsupervised compressor anomaly detection"
    }

    joblib.dump(artifact, MODEL_FILE)

    # 9. Summary
    print("\n" + "=" * 70)
    print("FACTORYOS - MODEL TRAINING SUMMARY")
    print("=" * 70)

    print("Algorithm: Isolation Forest")
    print("Training records:", len(train))
    print("Test records:", len(test))
    print("Features:", len(FEATURE_COLUMNS))
    print("Training anomaly threshold:", threshold)
    print("Test anomalies:", int(test_predictions.sum()))
    print("Test anomaly percentage:", round(
        test_predictions.mean() * 100, 3
    ))

    print("\nSaved files:")
    print(MODEL_FILE)
    print(PREDICTIONS_FILE)
    print(EVENT_REPORT_FILE)

    print("\nMETROPT-3 MODEL TRAINING COMPLETED")


if __name__ == "__main__":
    main()
