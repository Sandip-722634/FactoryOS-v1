
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df = df[
    (df["split"] == "test")
    & (df["COMP_mean"] == df["COMP_last"])
    & (df["COMP_last"] == 0)
].copy()

# Candidate thresholds to compare
pressure_thresholds = [1.70, 1.75, 1.80, 1.85, 1.90]
temperature_thresholds = [75, 78, 80, 82, 85]

events = ["Air_Leak_1", "Air_Leak_2", "Air_Leak_3"]
baseline = df[df["event_name"] == "Unreported_period"]

print("\nPRESSURE RULE: DV_pressure_mean > threshold")
print("Threshold | Leak 1 | Leak 2 | Leak 3 | Baseline alert rate")

for threshold in pressure_thresholds:
    rates = []

    for event in events:
        group = df[df["event_name"] == event]
        rate = (group["DV_pressure_mean"] > threshold).mean() * 100
        rates.append(rate)

    baseline_rate = (
        baseline["DV_pressure_mean"] > threshold
    ).mean() * 100

    print(
        f"{threshold:8.2f} | "
        f"{rates[0]:6.2f}% | "
        f"{rates[1]:6.2f}% | "
        f"{rates[2]:6.2f}% | "
        f"{baseline_rate:8.3f}%"
    )

print("\nTEMPERATURE RULE: Oil_temperature_mean > threshold")
print("Threshold | Leak 4 detection | Baseline alert rate")

leak4 = df[df["event_name"] == "Air_Leak_4"]

for threshold in temperature_thresholds:
    detection = (
        leak4["Oil_temperature_mean"] > threshold
    ).mean() * 100

    baseline_rate = (
        baseline["Oil_temperature_mean"] > threshold
    ).mean() * 100

    print(
        f"{threshold:8.1f} | "
        f"{detection:14.2f}% | "
        f"{baseline_rate:18.3f}%"
    )

print("\nMONTHLY BASELINE ALERT RATES")

baseline = baseline.copy()
baseline["month"] = pd.to_datetime(
    baseline["timestamp"]
).dt.to_period("M")

for threshold in [1.75, 1.80, 1.85]:
    print(f"\nPressure threshold: {threshold}")

    monthly = (
        baseline.assign(
            alert=baseline["DV_pressure_mean"] > threshold
        )
        .groupby("month")["alert"]
        .mean()
        .mul(100)
        .round(3)
    )

    print(monthly.to_string())
