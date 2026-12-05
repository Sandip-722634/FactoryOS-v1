
import pandas as pd

DATA_PATH = "data/processed/metropt3/metropt3_features_1min.csv"
EPISODE_PATH = "data/processed/metropt3/may_pressure_episodes.csv"

df = pd.read_csv(DATA_PATH)
episodes = pd.read_csv(EPISODE_PATH)

df["timestamp"] = pd.to_datetime(df["timestamp"])
episodes["start"] = pd.to_datetime(episodes["start"])
episodes["end"] = pd.to_datetime(episodes["end"])

state_columns = [
    "COMP_mean",
    "DV_eletric_mean",
    "Towers_mean",
    "MPG_mean",
    "LPS_mean",
    "Pressure_switch_mean",
    "Oil_level_mean",
    "Caudal_impulses_mean",
]

sensor_columns = [
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "Oil_temperature_mean",
    "Motor_current_mean",
]

print("\nCANDIDATE EPISODE OPERATING-SIGNAL ANALYSIS")

for _, episode in episodes.head(10).iterrows():
    start = episode["start"]
    end = episode["end"]

    subset = df[
        (df["timestamp"] >= start)
        & (df["timestamp"] <= end)
    ].copy()

    if subset.empty:
        continue

    print("\n" + "=" * 65)
    print(f"Period: {start} to {end}")
    print(f"Rows: {len(subset)}")
    print(f"Event labels: {subset['event_name'].value_counts().to_dict()}")

    print("\nSensor medians:")
    print(subset[sensor_columns].median().round(3).to_string())

    print("\nOperating-signal means:")
    print(subset[state_columns].mean().round(3).to_string())

    print("\nOperating-signal last-value counts:")
    for column in [
        "COMP_last",
        "DV_eletric_last",
        "Towers_last",
        "MPG_last",
        "LPS_last",
        "Pressure_switch_last",
        "Oil_level_last",
        "Caudal_impulses_last",
    ]:
        print(f"{column}: {subset[column].value_counts().to_dict()}")

print("\nANALYSIS COMPLETE")
