
import pandas as pd

path = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(path)

# Keep test data and stable COMP=0 operating periods
df = df[
    (df["split"] == "test")
    & (df["COMP_mean"] == df["COMP_last"])
    & (df["COMP_last"] == 0)
].copy()

sensors = [
    "DV_pressure_mean",
    "Oil_temperature_mean",
    "TP2_mean",
    "TP3_mean",
    "Motor_current_mean",
]

print("\nEVENT SENSOR DISTRIBUTIONS")
print("Percentiles: 10th, 50th, 90th")

for event, group in df.groupby("event_name"):
    print(f"\n--- {event} | Minutes: {len(group)} ---")

    for sensor in sensors:
        q = group[sensor].quantile([0.1, 0.5, 0.9])

        print(
            f"{sensor}: "
            f"P10={q.loc[0.1]:.3f}, "
            f"Median={q.loc[0.5]:.3f}, "
            f"P90={q.loc[0.9]:.3f}"
        )

# Monthly unreported baseline
df["month"] = pd.to_datetime(df["timestamp"]).dt.to_period("M")

baseline = df[df["event_name"] == "Unreported_period"]

print("\nMONTHLY UNREPORTED BASELINE")

print(
    baseline.groupby("month")[sensors]
    .median()
    .round(3)
    .to_string()
)
