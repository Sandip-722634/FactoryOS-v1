
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

# Stable COMP=0 operating mode
df = df[
    (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

# March 29 elevated-temperature episode
episode = df[
    (df["timestamp"] >= "2020-03-29 11:04:00")
    & (df["timestamp"] <= "2020-03-29 16:57:00")
].copy()

# Other unreported periods
baseline = df[
    (df["event_name"] == "Unreported_period")
].copy()

baseline = baseline.drop(episode.index)

columns = [
    "Oil_temperature_mean",
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "Reservoirs_mean",
    "Motor_current_mean",
]

print("\nTHERMAL SENSOR RELATIONSHIP ANALYSIS")
print("=" * 65)

print("\nMARCH 29 EPISODE MEDIANS")
print(episode[columns].median().round(3).to_string())

print("\nOTHER UNREPORTED COMP=0 MEDIANS")
print(baseline[columns].median().round(3).to_string())

print("\nMARCH 29 EPISODE CORRELATIONS")
print(
    episode[columns]
    .corr()["Oil_temperature_mean"]
    .round(3)
    .to_string()
)

print("\nBASELINE CORRELATIONS")
print(
    baseline[columns]
    .corr()["Oil_temperature_mean"]
    .round(3)
    .to_string()
)

print("\nAnalysis completed.")
