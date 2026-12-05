
from pathlib import Path
import pandas as pd
import joblib

DATA_DIR = Path("data/processed/metropt3")
MODEL_DIR = Path("backend/models/metropt3")

PREDICTIONS = MODEL_DIR / "metropt3_test_predictions.csv"
MODEL_FILE = MODEL_DIR / "metropt3_isolation_forest.joblib"

OUTPUT = MODEL_DIR / "metropt3_diagnostic_report"

OUTPUT.mkdir(parents=True, exist_ok=True)

print("=" * 70)
print("FACTORYOS - METROPT-3 MODEL DIAGNOSTICS")
print("=" * 70)

# 1. Load predictions and model
df = pd.read_csv(PREDICTIONS, parse_dates=["timestamp"])

artifact = joblib.load(MODEL_FILE)

# Merge operating-state information from processed data
test = pd.read_csv(
    DATA_DIR / "metropt3_test_march_september.csv",
    parse_dates=["timestamp"]
)

df = df.merge(
    test[["timestamp", "COMP_mean", "COMP_last",
          "Motor_current_mean", "Oil_temperature_mean",
          "DV_pressure_mean"]],
    on="timestamp",
    how="left",
    validate="one_to_one"
)

# 2. Monthly anomaly analysis
print("\n1. MONTHLY ANOMALY DISTRIBUTION")

df["month"] = df["timestamp"].dt.to_period("M").astype(str)

monthly = df.groupby("month").agg(
    total_minutes=("is_anomaly", "size"),
    anomaly_minutes=("is_anomaly", "sum"),
    mean_score=("anomaly_score", "mean")
)

monthly["anomaly_rate_percent"] = (
    monthly["anomaly_minutes"] /
    monthly["total_minutes"] * 100
)

print(monthly.round(3).to_string())

monthly.to_csv(OUTPUT / "monthly_anomaly_analysis.csv")

# 3. COMP operating-state analysis
print("\n2. ANOMALIES BY COMP STATE")

df["COMP_group"] = df["COMP_last"].map({
    0: "COMP_0",
    1: "COMP_1"
}).fillna("Unknown")

comp_report = df.groupby("COMP_group").agg(
    total_minutes=("is_anomaly", "size"),
    anomaly_minutes=("is_anomaly", "sum"),
    median_motor_current=("Motor_current_mean", "median"),
    median_score=("anomaly_score", "median")
)

comp_report["anomaly_rate_percent"] = (
    comp_report["anomaly_minutes"] /
    comp_report["total_minutes"] * 100
)

print(comp_report.round(3).to_string())

comp_report.to_csv(OUTPUT / "comp_state_anomaly_analysis.csv")

# 4. Event vs unreported score analysis
print("\n3. EVENT VS UNREPORTED SCORE DISTRIBUTION")

event_report = df.groupby("event_name").agg(
    total_minutes=("anomaly_score", "size"),
    anomaly_minutes=("is_anomaly", "sum"),
    score_mean=("anomaly_score", "mean"),
    score_median=("anomaly_score", "median"),
    score_min=("anomaly_score", "min"),
    score_max=("anomaly_score", "max")
)

event_report["anomaly_rate_percent"] = (
    event_report["anomaly_minutes"] /
    event_report["total_minutes"] * 100
)

print(event_report.round(4).to_string())

event_report.to_csv(OUTPUT / "event_score_analysis.csv")

# 5. Consecutive anomaly episodes
print("\n4. CONSECUTIVE ANOMALY EPISODES")

df = df.sort_values("timestamp").reset_index(drop=True)

# Break episodes when there is a timestamp gap > 1 minute
gap = df["timestamp"].diff().dt.total_seconds().gt(60)

# Start a new group when anomaly status changes or a time gap occurs
new_group = (
    df["is_anomaly"].ne(df["is_anomaly"].shift()) |
    gap
)

df["group_id"] = new_group.cumsum()

episodes = (
    df[df["is_anomaly"] == 1]
    .groupby("group_id")
    .agg(
        start=("timestamp", "min"),
        end=("timestamp", "max"),
        duration_minutes=("timestamp", "size"),
        mean_score=("anomaly_score", "mean"),
        event_name=("event_name", "first")
    )
    .reset_index(drop=True)
)

episodes = episodes.sort_values(
    "duration_minutes", ascending=False
)

print("Total anomaly episodes:", len(episodes))
print("\nLongest 20 episodes:")
print(episodes.head(20).to_string(index=False))

episodes.to_csv(
    OUTPUT / "anomaly_episodes.csv",
    index=False
)

# 6. Final diagnostic summary
print("\n5. FINAL SUMMARY")

print("Total test minutes:", len(df))
print("Total anomaly minutes:", int(df["is_anomaly"].sum()))
print("Anomaly episodes:", len(episodes))

if len(episodes):
    print(
        "Longest episode:",
        int(episodes["duration_minutes"].max()),
        "minutes"
    )

print("\nDiagnostic reports saved to:", OUTPUT)
print("\nDIAGNOSTICS COMPLETED")
