
from pathlib import Path
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

TRAIN_FILE = DATA_DIR / "metropt3_train_february.csv"
TEST_FILE = DATA_DIR / "metropt3_test_march_september.csv"

OUTPUT_DIR = MODEL_DIR / "feature_experiments"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

SENSORS = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Reservoirs", "Oil_temperature", "Motor_current"
]

STATES = [
    "DV_eletric", "Towers", "MPG", "LPS",
    "Pressure_switch", "Oil_level", "Caudal_impulses"
]

def features_for(sensors, include_states=True):
    columns = [
        f"{sensor}_{stat}"
        for sensor in sensors
        for stat in ["mean", "std", "min", "max"]
    ]

    if include_states:
        columns += [
            f"{state}_{stat}"
            for state in STATES
            for stat in ["mean", "last"]
        ]

    return columns


EXPERIMENTS = {
    "A_all_features": features_for(SENSORS),

    "B_without_temperature": features_for(
        [s for s in SENSORS if s != "Oil_temperature"]
    ),

    "C_pressure_current_only": features_for(
        ["TP2", "TP3", "H1", "DV_pressure",
         "Reservoirs", "Motor_current"],
        include_states=False
    )
}

PERCENTILES = [0.5, 1.0, 2.0]


def main():

    print("=" * 70)
    print("FACTORYOS - FEATURE ABLATION EXPERIMENTS")
    print("=" * 70)

    train = pd.read_csv(TRAIN_FILE)
    test = pd.read_csv(TEST_FILE)

    all_results = []

    for experiment_name, features in EXPERIMENTS.items():

        print(f"\nEXPERIMENT: {experiment_name}")
        print("Feature count:", len(features))

        for col in features:
            if col not in train.columns or col not in test.columns:
                raise ValueError(f"Missing feature: {col}")

        for mode in [0, 1]:

            train_mode = train[
                train["COMP_last"] == mode
            ]

            test_mode = test[
                test["COMP_last"] == mode
            ].copy()

            if len(train_mode) < 100 or len(test_mode) == 0:
                continue

            X_train = train_mode[features].astype(float)
            X_test = test_mode[features].astype(float)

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

                anomalies = (test_scores < threshold).astype(int)

                result = test_mode[
                    ["timestamp", "event_label", "event_name",
                     "COMP_mean"]
                ].copy()

                result["anomaly"] = anomalies

                result["state_type"] = "Stable"

                result.loc[
                    (result["COMP_mean"] > 0) &
                    (result["COMP_mean"] < 1),
                    "state_type"
                ] = "Mixed_transition"

                # Event and unreported rates
                event_rates = {}

                for event in [
                    "Air_Leak_1",
                    "Air_Leak_2",
                    "Air_Leak_3",
                    "Air_Leak_4",
                    "Unreported_period"
                ]:
                    subset = result[
                        result["event_name"] == event
                    ]

                    event_rates[event] = (
                        float(subset["anomaly"].mean() * 100)
                        if len(subset) else np.nan
                    )

                # Unreported rates by operating mode
                unreported = result[
                    result["event_label"] == 0
                ]

                stable_0 = unreported[
                    (unreported["COMP_mean"] == 0) &
                    (unreported["state_type"] == "Stable")
                ]

                stable_1 = unreported[
                    (unreported["COMP_mean"] == 1) &
                    (unreported["state_type"] == "Stable")
                ]

                mixed = unreported[
                    unreported["state_type"] == "Mixed_transition"
                ]

                row = {
                    "experiment": experiment_name,
                    "COMP_mode": mode,
                    "threshold_percentile": percentile,
                    "feature_count": len(features),
                    "threshold": threshold,
                    "test_anomaly_rate_percent":
                        anomalies.mean() * 100,
                    "unreported_anomaly_rate_percent":
                        event_rates["Unreported_period"],
                    "COMP0_unreported_rate_percent":
                        stable_0["anomaly"].mean() * 100
                        if len(stable_0) else np.nan,
                    "COMP1_unreported_rate_percent":
                        stable_1["anomaly"].mean() * 100
                        if len(stable_1) else np.nan,
                    "mixed_unreported_rate_percent":
                        mixed["anomaly"].mean() * 100
                        if len(mixed) else np.nan,
                    "Air_Leak_1_detection": event_rates["Air_Leak_1"],
                    "Air_Leak_2_detection": event_rates["Air_Leak_2"],
                    "Air_Leak_3_detection": event_rates["Air_Leak_3"],
                    "Air_Leak_4_detection": event_rates["Air_Leak_4"],
                }

                all_results.append(row)

                print(
                    f"COMP={mode}, threshold={percentile}% | "
                    f"unreported={row['unreported_anomaly_rate_percent']:.2f}%"
                )

    report = pd.DataFrame(all_results)

    report.to_csv(
        OUTPUT_DIR / "feature_ablation_results.csv",
        index=False
    )

    print("\n" + "=" * 70)
    print("EXPERIMENT RESULTS")
    print("=" * 70)

    print(
        report[
            [
                "experiment",
                "COMP_mode",
                "threshold_percentile",
                "unreported_anomaly_rate_percent",
                "COMP0_unreported_rate_percent",
                "COMP1_unreported_rate_percent",
                "Air_Leak_1_detection",
                "Air_Leak_2_detection",
                "Air_Leak_3_detection",
                "Air_Leak_4_detection"
            ]
        ].round(2).to_string(index=False)
    )

    print("\nSaved:")
    print(OUTPUT_DIR / "feature_ablation_results.csv")

    print("\nFEATURE EXPERIMENTS COMPLETED")


if __name__ == "__main__":
    main()
