
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

start = pd.Timestamp("2020-03-29 10:30:00")
end = pd.Timestamp("2020-03-29 17:30:00")

episode = df[
    (df["timestamp"] >= start)
    & (df["timestamp"] <= end)
].copy()

print("\nMARCH 29 TEMPERATURE EPISODE INVESTIGATION")
print("=" * 65)

print("\nRecord count:", len(episode))

print("\nOperating mode distribution:")
print(episode["COMP_last"].value_counts(dropna=False))

columns = [
    "Oil_temperature_mean",
    "Oil_temperature_min",
    "Oil_temperature_max",
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "Reservoirs_mean",
    "Motor_current_mean",
    "COMP_mean",
    "COMP_last",
    "sample_count",
]

print("\nSensor statistics:")
print(episode[columns].describe().round(3).to_string())

print("\nTemperature above 80 degrees:")
print(
    (episode["Oil_temperature_mean"] > 80).sum(),
    "minutes"
)

print("\nEvent labels:")
print(episode["event_name"].value_counts().to_string())

print("\nInvestigation completed.")
