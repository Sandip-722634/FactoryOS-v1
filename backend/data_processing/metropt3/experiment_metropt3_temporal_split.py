
from pathlib import Path
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

OUTPUT_DIR = MODEL_DIR / "temporal_split_experiments"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

FEATURE_SETS = {
    "A_all_features": [
        f"{s}_{stat}"
        for s in [
            "TP2", "TP3", "H1", "DV_pressure",
            "Reservoirs", "Oil_temperature", "Motor_current"
        ]
        for stat in ["mean", "std", "min", "max"]
    ] + [
        f"{s}_{stat}"
        for s in [
            "DV_eletric", "Towers", "MPG", "LPS",
            "Pressure_switch", "Oil_level", "Caudal_impulses"
        ]
        for stat in ["mean", "last"]
    ],

    "B_without_temperature": [
        f"{s}_{stat}"
        for s in [
            "TP2", "TP3", "H1", "DV_pressure",
            "Reservoirs", "Motor_current"
        ]
        for stat in ["mean", "std", "min", "max"]
    ] + [
        f"{s}_{stat}"
        for s in [
            "DV_eletric", "Towers", "MPG", "LPS",
            "Pressure_switch", "Oil_level", "Caudal_impulses"
        ]
        for stat in ["mean", "last"]
    ],

    "C_pressure_current_only": [
        f"{s}_{stat}"
        for s in [
            "TP2", "TP3", "H1", "DV_pressure",
            "Reservoirs", "Motor_current"
        ]
        for stat in ["mean", "std", "min", "max"]
    ]
}

PERCENTILES = [0.5, 1.0]


def load_data():
    feb = pd.read_csv(
        DATA_DIR / "metropt3_train_february.csv",
        parse_dates=["timestamp"]
    )

    old_test = pd.read_csv(
        DATA_DIR / "metropt3_test_march_september.csv",
        parse_dates=["timestamp"]
    )

    # Combine February and March for training.
    march = old_test[
        old_test["timestamp"] < pd.Timestamp("2020-04-01")
    ].copy()

    # April onward remains chronological test data.
    test = old_test[
        old_test["timestamp"] >= pd.Timestamp("2020-04-01")
    ].copy()

    train = pd.concat(
        [feb, march],
        ignore_index=True
    )

    return train, test


def main():

    print("=" * 70)
    print("FACTORYOS - TEMPORAL SPLIT EXPERIMENT")
    print("=" * 70)

    train, test = load_data()

    print("\n1. DATA SPLIT")
    print("Training:", len(train))
    print("Testing:", len(test))

    print(
        "Training period:",
        train["timestamp"].min(),
        "to",
        train["timestamp"].max()
    )

    print(
        "Testing period:",
        test["timestamp"].min(),
        "to",
        test["timestamp"].max()
    )

    # Only train on stable operating-state minutes.
    train["stable_state"] = (
        (train["COMP_mean"] == 0) |
        (train["COMP_mean"] == 1)
    )

    train_stable = train[
        train["stable_state"]
    ].copy()

    print("\n2. STABLE TRAINING COUNTS")

    print(
        train_stable["COMP_last"]
        .value_counts()
        .sort_index()
    )

    results = []
    detailed_predictions = []

    for experiment_name, features in FEATURE_SETS.items():

        print("\nEXPERIMENT:", experiment_name)

        missing = [
            col for col in features
            if col not in train.columns or col not in test.columns
        ]

        if missing:
            raise ValueError(f"Missing features: {missing}")

        for mode in [0, 1]:

            mode_train = train_stable[
                train_stable["COMP_last"] == mode
            ]

            # Keep every test minute for reporting.
            mode_test = test[
                test["COMP_last"] == mode
            ].copy()

            if len(mode_train) < 100 or len(mode_test) == 0:
                continue

            # Exclude mixed operating-state minutes from scoring.
            mode_test["is_stable"] = (
                mode_test["COMP_mean"] == mode
            )

            stable_test = mode_test[
                mode_test["is_stable"]
            ].copy()

            X_train = mode_train[features].astype(float)
            X_test = stable_test[features].astype(float)

            if len(X_test) == 0:
                continue

            model = IsolationForest(
                n_estimators=300,
                max_samples="auto",
                contamination="auto",
                random_state=42,
                n_jobs=-1
            )

            model.fit(X_train)

            train_scores = model.decision_function(X_train)
            test_scores = model.decision_function(X_test)

            for percentile in PERCENTILES:

                threshold = float(
                    np.percentile(train_scores, percentile)
                )

                predictions = (
                    test_scores < threshold
                ).astype(int)

                scored = stable_test[
                    ["timestamp", "event_label", "event_name"]
                ].copy()

                scored["COMP_mode"] = mode
                scored["anomaly_score"] = test_scores
                scored["is_anomaly"] = predictions
                scored["experiment"] = experiment_name
                scored["threshold_percentile"] = percentile

                detailed_predictions.append(scored)

                # Metrics for this operating mode.
                unreported = scored[
                    scored["event_label"] == 0
                ]

                unreported_rate = (
                    unreported["is_anomaly"].mean() * 100
                    if len(unreported) else np.nan
                )

                results.append({
                    "experiment": experiment_name,
                    "COMP_mode": mode,
                    "threshold_percentile": percentile,
                    "training_minutes": len(mode_train),
                    "testing_stable_minutes": len(stable_test),
                    "unreported_anomaly_rate": unreported_rate,
                    "test_anomaly_rate": predictions.mean() * 100
                })

                print(
                    f"COMP={mode}, threshold={percentile}% | "
                    f"unreported={unreported_rate:.2f}%"
                )

    # Combine results from both operating-mode models.
    if not detailed_predictions:
        raise ValueError("No predictions generated.")

    all_predictions = pd.concat(
        detailed_predictions,
        ignore_index=True
    )

    all_predictions.to_csv(
        OUTPUT_DIR / "detailed_predictions.csv",
        index=False
    )

    # Overall event detection is calculated across both modes.
    print("\n3. COMBINED EVENT DETECTION")

    combined_rows = []

    for (experiment, percentile), group in all_predictions.groupby(
        ["experiment", "threshold_percentile"]
    ):

        print(f"\n{experiment} | threshold={percentile}%")

        for event in [
            "Air_Leak_1",
            "Air_Leak_2",
            "Air_Leak_3",
            "Air_Leak_4",
            "Unreported_period"
        ]:

            subset = group[
                group["event_name"] == event
            ]

            if len(subset) == 0:
                continue

            rate = subset["is_anomaly"].mean() * 100

            combined_rows.append({
                "experiment": experiment,
                "threshold_percentile": percentile,
                "event_name": event,
                "scored_minutes": len(subset),
                "anomaly_minutes": int(subset["is_anomaly"].sum()),
                "detection_or_anomaly_rate_percent": rate
            })

            print(
                f"{event}: {rate:.2f}% "
                f"({int(subset['is_anomaly'].sum())}/{len(subset)})"
            )

    # Transition minutes remain separately identifiable.
    transitions = test[
        (test["COMP_mean"] > 0) &
        (test["COMP_mean"] < 1)
    ]

    print("\n4. TRANSITION MINUTES")
    print("Transition minutes:", len(transitions))

    event_report = pd.DataFrame(combined_rows)
    result_report = pd.DataFrame(results)

    event_report.to_csv(
        OUTPUT_DIR / "combined_event_report.csv",
        index=False
    )

    result_report.to_csv(
        OUTPUT_DIR / "mode_performance_report.csv",
        index=False
    )

    print("\n5. OUTPUT FILES")
    print(OUTPUT_DIR / "detailed_predictions.csv")
    print(OUTPUT_DIR / "combined_event_report.csv")
    print(OUTPUT_DIR / "mode_performance_report.csv")

    print("\nTEMPORAL SPLIT EXPERIMENT COMPLETED")


if __name__ == "__main__":
    main()
