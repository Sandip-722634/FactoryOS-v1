
import os
import pandas as pd

# ============================================================
# FACTORYOS - METROPT-3 RULE-BASED ANOMALY DETECTOR
# ============================================================

DATA_PATH = "data/processed/metropt3/metropt3_features_1min.csv"
OUTPUT_DIR = "backend/models/metropt3/rule_detector"

PRESSURE_THRESHOLD = 1.75
TEMPERATURE_THRESHOLD = 80.0

MIN_PERSISTENCE_MINUTES = 10
MAX_GAP_MINUTES = 2

os.makedirs(OUTPUT_DIR, exist_ok=True)

# ============================================================
# 1. LOAD DATA AND SELECT TEST PERIOD
# ============================================================

print("Loading MetroPT-3 dataset...")

df = pd.read_csv(DATA_PATH)

df["timestamp"] = pd.to_datetime(df["timestamp"])

# Evaluate only the test period (March-September 2020)
df = df[df["split"] == "test"].copy()

df = df.sort_values("timestamp").reset_index(drop=True)

if df.empty:
    raise ValueError("No test-period records found. Check the split column.")

print(f"Test-period records: {len(df):,}")

# ============================================================
# 2. IDENTIFY STABLE OPERATING MODE
# ============================================================

df["stable_mode"] = (
    (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
)

# ============================================================
# 3. APPLY RULE-BASED DETECTORS
# ============================================================

df["pressure_flag"] = (
    df["stable_mode"]
    & (df["DV_pressure_mean"] > PRESSURE_THRESHOLD)
)

df["temperature_flag"] = (
    df["stable_mode"]
    & (df["Oil_temperature_mean"] > TEMPERATURE_THRESHOLD)
)

# ============================================================
# 4. EXTRACT PERSISTENT ANOMALY EPISODES
# ============================================================

def extract_episodes(data, flag_column, detector_name):

    flagged = data[data[flag_column]].copy()

    if flagged.empty:
        return pd.DataFrame()

    flagged["gap_minutes"] = (
        flagged["timestamp"].diff().dt.total_seconds() / 60
    )

    flagged["episode_id"] = (
        flagged["gap_minutes"].isna()
        | (flagged["gap_minutes"] > MAX_GAP_MINUTES)
    ).cumsum()

    results = []

    for episode_id, group in flagged.groupby("episode_id"):

        start = group["timestamp"].min()
        end = group["timestamp"].max()

        observed_minutes = len(group)

        if observed_minutes < MIN_PERSISTENCE_MINUTES:
            continue

        results.append({
            "detector": detector_name,
            "start": start,
            "end": end,
            "observed_minutes": observed_minutes,
            "elapsed_minutes": (
                end - start
            ).total_seconds() / 60 + 1,
            "event_name": group["event_name"].mode().iloc[0],
            "pressure_median": group["DV_pressure_mean"].median(),
            "temperature_median": group["Oil_temperature_mean"].median(),
            "motor_current_median": group["Motor_current_mean"].median(),
            "sample_count_median": group["sample_count"].median(),
        })

    return pd.DataFrame(results)


pressure_episodes = extract_episodes(
    df, "pressure_flag", "Pressure"
)

temperature_episodes = extract_episodes(
    df, "temperature_flag", "Temperature"
)

episodes = pd.concat(
    [pressure_episodes, temperature_episodes],
    ignore_index=True
)

if not episodes.empty:
    episodes = episodes.sort_values("start")

# ============================================================
# 5. SAVE MINUTE-LEVEL PREDICTIONS
# ============================================================

predictions = df[[
    "timestamp",
    "event_name",
    "event_label",
    "COMP_mean",
    "COMP_last",
    "sample_count",
    "DV_pressure_mean",
    "Oil_temperature_mean",
    "pressure_flag",
    "temperature_flag",
]].copy()

predictions.to_csv(
    f"{OUTPUT_DIR}/minute_predictions.csv",
    index=False
)

episodes.to_csv(
    f"{OUTPUT_DIR}/detected_episodes.csv",
    index=False
)

# ============================================================
# 6. DISPLAY DETECTOR CONFIGURATION
# ============================================================

print("\nFACTORYOS METROPT-3 RULE DETECTOR")
print("=" * 65)

print(f"Pressure threshold: {PRESSURE_THRESHOLD}")
print(f"Temperature threshold: {TEMPERATURE_THRESHOLD}")
print(f"Minimum persistence: {MIN_PERSISTENCE_MINUTES} observed minutes")
print(f"Maximum episode gap: {MAX_GAP_MINUTES} minutes")

# ============================================================
# 7. DISPLAY DETECTED EPISODES
# ============================================================

print("\nDETECTED EPISODES")

if episodes.empty:
    print("No persistent episodes detected.")
else:
    print(episodes.to_string(index=False))

# ============================================================
# 8. REPORTED AIR-LEAK EVENT DETECTION
# ============================================================

print("\nREPORTED EVENT MINUTE-LEVEL DETECTION")

for event in [
    "Air_Leak_1",
    "Air_Leak_2",
    "Air_Leak_3",
    "Air_Leak_4",
]:

    group = predictions[
        (predictions["event_name"] == event)
        & (predictions["COMP_mean"] == 0)
        & (predictions["COMP_last"] == 0)
    ]

    if group.empty:
        continue

    pressure_rate = group["pressure_flag"].mean() * 100
    temperature_rate = group["temperature_flag"].mean() * 100

    combined_rate = (
        group["pressure_flag"] | group["temperature_flag"]
    ).mean() * 100

    print(
        f"{event}: "
        f"Pressure={pressure_rate:.2f}% | "
        f"Temperature={temperature_rate:.2f}% | "
        f"Combined={combined_rate:.2f}%"
    )

# ============================================================
# 9. UNREPORTED PERIOD ALERT RATES
# ============================================================

print("\nUNREPORTED PERIOD ALERT RATES")

baseline = predictions[
    (predictions["event_name"] == "Unreported_period")
    & (predictions["COMP_mean"] == 0)
    & (predictions["COMP_last"] == 0)
].copy()

if baseline.empty:
    print("No unreported stable operating records found.")
else:

    for column in ["pressure_flag", "temperature_flag"]:

        rate = baseline[column].mean() * 100

        print(f"{column}: {rate:.3f}%")

    combined = (
        baseline["pressure_flag"] | baseline["temperature_flag"]
    ).mean() * 100

    print(f"Combined alert rate: {combined:.3f}%")

    # Monthly alert rates
    print("\nMONTHLY UNREPORTED ALERT RATES")

    baseline["month"] = baseline["timestamp"].dt.to_period("M")

    monthly_rates = (
        baseline.groupby("month")[
            ["pressure_flag", "temperature_flag"]
        ]
        .mean()
        .mul(100)
        .round(3)
    )

    monthly_rates["combined_alert_rate"] = (
        baseline.assign(
            combined=baseline["pressure_flag"]
            | baseline["temperature_flag"]
        )
        .groupby("month")["combined"]
        .mean()
        .mul(100)
        .round(3)
    )

    print(monthly_rates.to_string())

# ============================================================
# 10. OUTPUT FILES
# ============================================================

print("\nOUTPUT FILES")

print(f"{OUTPUT_DIR}/minute_predictions.csv")
print(f"{OUTPUT_DIR}/detected_episodes.csv")

print("\nDETECTOR EXPERIMENT COMPLETED")
