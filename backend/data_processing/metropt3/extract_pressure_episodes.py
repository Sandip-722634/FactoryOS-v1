
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

df = df[
    (df["split"] == "test")
    & (df["event_name"] == "Unreported_period")
    & (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

df = df.sort_values("timestamp")
df["pressure_alert"] = df["DV_pressure_mean"] > 1.75

# Extract consecutive alert episodes; tolerate gaps up to 2 minutes
alerts = df[df["pressure_alert"]].copy()
alerts["time_gap"] = alerts["timestamp"].diff().dt.total_seconds().div(60)

alerts["episode_id"] = (
    (alerts["time_gap"].isna()) | (alerts["time_gap"] > 2)
).cumsum()

sensors = [
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "H1_mean",
    "Reservoirs_mean",
    "Oil_temperature_mean",
    "Motor_current_mean",
]

rows = []

for episode_id, group in alerts.groupby("episode_id"):
    start = group["timestamp"].min()
    end = group["timestamp"].max()

    rows.append({
        "start": start,
        "end": end,
        "minutes": len(group),
        "duration_minutes": round(
            (end - start).total_seconds() / 60 + 1, 1
        ),
        **{
            sensor: round(group[sensor].median(), 3)
            for sensor in sensors
        },
    })

result = pd.DataFrame(rows)

if not result.empty:
    result = result.sort_values("minutes", ascending=False)

print("\nUNREPORTED PRESSURE EPISODES")
print(result.head(30).to_string(index=False))

output = "data/processed/metropt3/may_pressure_episodes.csv"
result.to_csv(output, index=False)

print(f"\nSaved: {output}")
