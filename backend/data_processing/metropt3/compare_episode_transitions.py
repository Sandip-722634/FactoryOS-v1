
import pandas as pd

DATA = "data/processed/metropt3/metropt3_features_1min.csv"
EPISODES = "data/processed/metropt3/may_pressure_episodes.csv"

df = pd.read_csv(DATA)
episodes = pd.read_csv(EPISODES)

df["timestamp"] = pd.to_datetime(df["timestamp"])
episodes["start"] = pd.to_datetime(episodes["start"])
episodes["end"] = pd.to_datetime(episodes["end"])

sensors = [
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "Reservoirs_mean",
    "Oil_temperature_mean",
    "Motor_current_mean",
]

# Compare 60 minutes before and after each episode
for _, ep in episodes.head(4).iterrows():
    start = ep["start"]
    end = ep["end"]

    periods = {
        "BEFORE": (start - pd.Timedelta(minutes=60), start),
        "DURING": (start, end + pd.Timedelta(minutes=1)),
        "AFTER": (end + pd.Timedelta(minutes=1),
                  end + pd.Timedelta(minutes=61)),
    }

    print("\n" + "=" * 75)
    print(f"EPISODE: {start} to {end}")

    for label, (begin, finish) in periods.items():
        part = df[
            (df["timestamp"] >= begin)
            & (df["timestamp"] < finish)
        ]

        print(f"\n{label} | Rows: {len(part)}")

        if part.empty:
            print("No data available")
            continue

        print(part[sensors].median().round(3).to_string())

print("\nCOMPARISON COMPLETE")
