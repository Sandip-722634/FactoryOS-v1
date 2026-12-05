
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

OUTPUT = MODEL_DIR / "transition_temperature_report"
OUTPUT.mkdir(parents=True, exist_ok=True)

print("=" * 70)
print("FACTORYOS - TRANSITION AND TEMPERATURE ANALYSIS")
print("=" * 70)

# Merge predictions with operating-state and sensor information
df = test.merge(
    pred[
        ["timestamp", "is_anomaly", "anomaly_score"]
    ],
    on="timestamp",
    how="inner",
    validate="one_to_one"
)

df["month"] = df["timestamp"].dt.to_period("M").astype(str)

# 1. Classify operating states
df["state_type"] = "COMP_0_stable"

df.loc[
    df["COMP_last"] == 1,
    "state_type"
] = "COMP_1_stable"

df.loc[
    (df["COMP_mean"] > 0) &
    (df["COMP_mean"] < 1),
    "state_type"
] = "Mixed_transition"

print("\n1. MONTHLY TEMPERATURE DISTRIBUTION")

temperature = df.groupby("month")[
    "Oil_temperature_mean"
].agg(
    ["count", "mean", "median", "std", "min", "max"]
)

print(temperature.round(3).to_string())

temperature.to_csv(
    OUTPUT / "monthly_temperature.csv"
)

# 2. Anomaly rates by state and month
print("\n2. MONTHLY ANOMALY RATES BY OPERATING STATE")

monthly_state = df.groupby(
    ["month", "state_type"]
).agg(
    total_minutes=("is_anomaly", "size"),
    anomaly_minutes=("is_anomaly", "sum"),
    median_temperature=("Oil_temperature_mean", "median")
)

monthly_state["anomaly_rate_percent"] = (
    monthly_state["anomaly_minutes"] /
    monthly_state["total_minutes"] * 100
)

print(monthly_state.round(3).to_string())

monthly_state.to_csv(
    OUTPUT / "monthly_state_anomaly_rates.csv"
)

# 3. Event periods versus transition minutes
print("\n3. EVENT PERIODS AND TRANSITIONS")

event_analysis = df.groupby(
    ["event_name", "state_type"]
).agg(
    total_minutes=("is_anomaly", "size"),
    anomaly_minutes=("is_anomaly", "sum"),
    median_temperature=("Oil_temperature_mean", "median")
)

event_analysis["anomaly_rate_percent"] = (
    event_analysis["anomaly_minutes"] /
    event_analysis["total_minutes"] * 100
)

print(event_analysis.round(3).to_string())

event_analysis.to_csv(
    OUTPUT / "event_transition_analysis.csv"
)

# 4. Temperature distribution by COMP state
print("\n4. TEMPERATURE BY OPERATING STATE")

temperature_state = df.groupby("state_type")[
    "Oil_temperature_mean"
].agg(
    ["count", "median", "mean", "std", "min", "max"]
)

print(temperature_state.round(3).to_string())

temperature_state.to_csv(
    OUTPUT / "temperature_by_state.csv"
)

# 5. Temperature quantiles
print("\n5. TEMPERATURE QUANTILES BY MONTH")

quantiles = df.groupby("month")[
    "Oil_temperature_mean"
].quantile([0.10, 0.25, 0.50, 0.75, 0.90]).unstack()

print(quantiles.round(3).to_string())

quantiles.to_csv(
    OUTPUT / "monthly_temperature_quantiles.csv"
)

# 6. Summary
print("\n6. FINAL SUMMARY")

print("Test records:", len(df))

print(
    "Mixed transition minutes:",
    int((df["state_type"] == "Mixed_transition").sum())
)

print(
    "Mixed transition anomaly rate:",
    round(
        df.loc[
            df["state_type"] == "Mixed_transition",
            "is_anomaly"
        ].mean() * 100,
        3
    ),
    "%"
)

print("\nReports saved to:", OUTPUT)
print("\nTRANSITION AND TEMPERATURE ANALYSIS COMPLETED")
