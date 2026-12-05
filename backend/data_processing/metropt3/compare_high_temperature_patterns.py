
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

df = df[
    (df["event_name"] == "Unreported_period")
    & (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

# March 29 episode
episode = df[
    (df["timestamp"] >= "2020-03-29 11:04:00")
    & (df["timestamp"] <= "2020-03-29 16:57:00")
].copy()

# Other high-temperature periods
high_temp = df[
    (df["Oil_temperature_mean"] > 78)
].copy()

high_temp = high_temp.drop(episode.index)

columns = [
    "Oil_temperature_mean",
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "Reservoirs_mean",
    "Motor_current_mean",
]

print("\nHIGH-TEMPERATURE PATTERN COMPARISON")
print("=" * 65)

print("\nMarch 29 episode records:", len(episode))
print("Other high-temperature records:", len(high_temp))

print("\nMarch 29 sensor medians:")
print(episode[columns].median().round(3).to_string())

print("\nOther high-temperature sensor medians:")
print(high_temp[columns].median().round(3).to_string())

print("\nOther high-temperature date ranges:")

if not high_temp.empty:
    high_temp["date"] = high_temp["timestamp"].dt.date

    print(
        high_temp.groupby("date").agg(
            records=("timestamp", "count"),
            temperature_median=("Oil_temperature_mean", "median"),
            pressure_median=("DV_pressure_mean", "median"),
            TP3_median=("TP3_mean", "median"),
            current_median=("Motor_current_mean", "median"),
        ).round(3).to_string()
    )

print("\nComparison completed.")

