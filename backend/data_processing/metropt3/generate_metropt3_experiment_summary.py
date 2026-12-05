
import pandas as pd
from pathlib import Path

BASE = Path("backend/models/metropt3")

print("\nFACTORYOS - METROPT-3 EXPERIMENT SUMMARY")
print("=" * 70)

# Dataset split
df = pd.read_csv(
    "data/processed/metropt3/metropt3_features_1min.csv"
)

df["timestamp"] = pd.to_datetime(df["timestamp"])

print("\n1. DATASET")
print("Total records:", len(df))
print("Training records:", (df["split"] == "train").sum())
print("Testing records:", (df["split"] == "test").sum())
print("Date range:", df["timestamp"].min(), "to", df["timestamp"].max())

# Rule detector
path = BASE / "rule_detector" / "minute_predictions.csv"
pred = pd.read_csv(path)

print("\n2. RULE DETECTOR")

baseline = pred[
    (pred["event_name"] == "Unreported_period")
    & (pred["COMP_mean"] == 0)
    & (pred["COMP_last"] == 0)
]

for col in ["pressure_flag", "temperature_flag"]:
    print(
        col,
        "alert rate:",
        round(pred.loc[baseline.index, col].mean() * 100, 3),
        "%"
    )

print(
    "Combined alert rate:",
    round(
        (
            baseline["pressure_flag"].astype(bool)
            | baseline["temperature_flag"].astype(bool)
        ).mean() * 100,
        3
    ),
    "%"
)

print("\n3. REPORTED EVENT DETECTION")

for event in [
    "Air_Leak_1",
    "Air_Leak_2",
    "Air_Leak_3",
    "Air_Leak_4",
]:

    group = pred[
        (pred["event_name"] == event)
        & (pred["COMP_mean"] == 0)
        & (pred["COMP_last"] == 0)
    ]

    if group.empty:
        continue

    combined = (
        group["pressure_flag"].astype(bool)
        | group["temperature_flag"].astype(bool)
    ).mean() * 100

    print(f"{event}: {combined:.2f}%")

# Episode count
episode_path = BASE / "rule_detector" / "detected_episodes.csv"

episodes = pd.read_csv(episode_path)

print("\n4. PERSISTENT EPISODES")
print("Total episodes:", len(episodes))

if not episodes.empty:
    print(episodes["detector"].value_counts().to_string())

    print("\nEpisode categories:")
    print(episodes["event_name"].value_counts().to_string())

# Model status
print("\n5. EXPERIMENTAL MODEL STATUS")
print("Global Isolation Forest: Experimental")
print("Mode-specific Isolation Forest: Experimental")
print("Pressure rule detector: Experimental")
print("Thermal rule detector: Experimental")
print("Production validation: Not completed")

print("\n6. IMPORTANT LIMITATIONS")
print("- Only four reported air-leak periods.")
print("- Unreported periods are not confirmed healthy.")
print("- Thresholds were explored using reported event periods.")
print("- Operating distribution shifts exist.")
print("- No independent external validation.")
print("- No real-time industrial sensor integration.")

print("\nSUMMARY GENERATED")
