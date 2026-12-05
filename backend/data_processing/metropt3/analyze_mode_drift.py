
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

train = pd.read_csv(
    DATA_DIR / "metropt3_train_february.csv",
    parse_dates=["timestamp"]
)

test = pd.read_csv(
    DATA_DIR / "metropt3_test_march_september.csv",
    parse_dates=["timestamp"]
)

pred = pd.read_csv(
    MODEL_DIR / "metropt3_mode_predictions.csv",
    parse_dates=["timestamp"]
)

OUTPUT = MODEL_DIR / "mode_drift_report"
OUTPUT.mkdir(parents=True, exist_ok=True)

SENSORS = [
    "TP2_mean",
    "TP3_mean",
    "H1_mean",
    "DV_pressure_mean",
    "Reservoirs_mean",
    "Oil_temperature_mean",
    "Motor_current_mean"
]

print("=" * 70)
print("FACTORYOS - OPERATING MODE DRIFT ANALYSIS")
print("=" * 70)

# 1. COMP distribution by month
print("\n1. COMP DISTRIBUTION BY MONTH")

for name, data in [("TRAIN", train), ("TEST", test)]:
    data = data.copy()
    data["month"] = data["timestamp"].dt.to_period("M").astype(str)

    print(f"\n{name}")

    counts = pd.crosstab(
        data["month"],
        data["COMP_last"],
        normalize="index"
    ) * 100

    print(counts.round(2).to_string())

    counts.to_csv(
        OUTPUT / f"{name.lower()}_comp_month_distribution.csv"
    )

# 2. COMP training vs testing counts
print("\n2. TRAIN VS TEST MODE COUNTS")

print("Training:")
print(train["COMP_last"].value_counts().sort_index())

print("\nTesting:")
print(test["COMP_last"].value_counts().sort_index())

# 3. Sensor distribution by operating mode
print("\n3. SENSOR DISTRIBUTION SHIFT")

for mode in [0, 1]:

    tr = train[train["COMP_last"] == mode]
    te = test[test["COMP_last"] == mode]

    print(f"\nCOMP = {mode}")
    print("Training minutes:", len(tr))
    print("Testing minutes:", len(te))

    if len(tr) == 0 or len(te) == 0:
        continue

    comparison = pd.DataFrame({
        "train_median": tr[SENSORS].median(),
        "test_median": te[SENSORS].median(),
        "train_std": tr[SENSORS].std(),
        "test_std": te[SENSORS].std()
    })

    comparison["median_difference"] = (
        comparison["test_median"] -
        comparison["train_median"]
    )

    print(comparison.round(3).to_string())

    comparison.to_csv(
        OUTPUT / f"comp_{mode}_sensor_drift.csv"
    )

# 4. Mixed operating-state minutes
print("\n4. COMP TRANSITION MINUTES")

for name, data in [("TRAIN", train), ("TEST", test)]:

    mixed = (
        (data["COMP_mean"] > 0) &
        (data["COMP_mean"] < 1)
    )

    print(f"\n{name}")
    print("Total minutes:", len(data))
    print("Mixed-state minutes:", int(mixed.sum()))
    print(
        "Mixed-state percentage:",
        round(mixed.mean() * 100, 3)
    )

# 5. Anomaly rate by pure and mixed state
print("\n5. ANOMALY RATE BY OPERATING STATE")

merged = test[
    ["timestamp", "COMP_mean", "COMP_last"]
].merge(
    pred[["timestamp", "is_anomaly"]],
    on="timestamp",
    how="inner",
    validate="one_to_one"
)

merged["state_type"] = "Pure state"

merged.loc[
    (merged["COMP_mean"] > 0) &
    (merged["COMP_mean"] < 1),
    "state_type"
] = "Mixed transition"

report = merged.groupby("state_type").agg(
    total_minutes=("is_anomaly", "size"),
    anomalies=("is_anomaly", "sum")
)

report["anomaly_rate_percent"] = (
    report["anomalies"] /
    report["total_minutes"] * 100
)

print(report.round(3).to_string())

report.to_csv(
    OUTPUT / "transition_anomaly_analysis.csv"
)

print("\nReports saved to:", OUTPUT)
print("\nMODE DRIFT ANALYSIS COMPLETED")
