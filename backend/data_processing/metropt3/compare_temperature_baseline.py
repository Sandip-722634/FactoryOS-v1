
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

# Compare only unreported, stable COMP=0 periods
baseline = df[
    (df["event_name"] == "Unreported_period")
    & (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

# March 29 episode
episode = baseline[
    (baseline["timestamp"] >= "2020-03-29 11:04:00")
    & (baseline["timestamp"] <= "2020-03-29 16:57:00")
].copy()

# Remaining baseline records
normal = baseline.drop(episode.index)

print("\nTEMPERATURE BASELINE COMPARISON")
print("=" * 65)

print("\nMarch 29 episode:")
print(episode["Oil_temperature_mean"].describe(
    percentiles=[0.10, 0.25, 0.50, 0.75, 0.90]
).round(3))

print("\nOther unreported COMP=0 periods:")
print(normal["Oil_temperature_mean"].describe(
    percentiles=[0.10, 0.25, 0.50, 0.75, 0.90]
).round(3))

print("\nPercentage of other baseline minutes above thresholds:")

for threshold in [70, 75, 78, 80, 82, 85]:
    rate = (
        normal["Oil_temperature_mean"] > threshold
    ).mean() * 100

    print(f"Above {threshold} C: {rate:.3f}%")

print("\nMonthly baseline temperature median:")

normal["month"] = normal["timestamp"].dt.to_period("M")

print(
    normal.groupby("month")["Oil_temperature_mean"]
    .median()
    .round(3)
    .to_string()
)

print("\nComparison completed.")
