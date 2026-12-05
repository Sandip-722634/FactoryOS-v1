
import pandas as pd

DATA = "data/processed/metropt3/metropt3_features_1min.csv"
EPISODES = "data/processed/metropt3/may_pressure_episodes.csv"

df = pd.read_csv(DATA)
episodes = pd.read_csv(EPISODES)

df["timestamp"] = pd.to_datetime(df["timestamp"])
episodes["start"] = pd.to_datetime(episodes["start"])
episodes["end"] = pd.to_datetime(episodes["end"])

for _, ep in episodes.head(4).iterrows():
    start, end = ep["start"], ep["end"]

    periods = {
        "BEFORE": (start - pd.Timedelta(minutes=60), start),
        "DURING": (start, end + pd.Timedelta(minutes=1)),
        "AFTER": (end + pd.Timedelta(minutes=1),
                  end + pd.Timedelta(minutes=61)),
    }

    print("\n" + "=" * 65)
    print(f"{start} to {end}")

    for name, (begin, finish) in periods.items():
        part = df[
            (df["timestamp"] >= begin)
            & (df["timestamp"] < finish)
        ]

        if part.empty:
            print(f"\n{name}: No data")
            continue

        print(f"\n{name}: {len(part)} minutes")
        print("COMP_last:", part["COMP_last"].value_counts().to_dict())
        print("COMP_mean:", part["COMP_mean"].round(2).value_counts().to_dict())
        print("Motor current median:",
              round(part["Motor_current_mean"].median(), 3))
        print("Pressure median:",
              round(part["DV_pressure_mean"].median(), 3))

print("\nMODE VERIFICATION COMPLETE")
