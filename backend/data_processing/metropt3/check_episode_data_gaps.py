
import pandas as pd

DATA = "data/processed/metropt3/metropt3_features_1min.csv"
EPISODES = "data/processed/metropt3/may_pressure_episodes.csv"

df = pd.read_csv(DATA)
episodes = pd.read_csv(EPISODES)

df["timestamp"] = pd.to_datetime(df["timestamp"])
episodes["start"] = pd.to_datetime(episodes["start"])
episodes["end"] = pd.to_datetime(episodes["end"])

df = df.sort_values("timestamp").reset_index(drop=True)

print("\nTIMESTAMP CONTINUITY AROUND CANDIDATE EPISODES")

for _, ep in episodes.head(4).iterrows():
    start, end = ep["start"], ep["end"]

    before = df[df["timestamp"] < start].tail(1)
    during_start = df[df["timestamp"] >= start].head(1)
    during_end = df[df["timestamp"] <= end].tail(1)
    after = df[df["timestamp"] > end].head(1)

    print("\n" + "=" * 65)
    print(f"Episode: {start} to {end}")

    for label, part in [
        ("Previous observation", before),
        ("First observation at/after start", during_start),
        ("Last observation at/before end", during_end),
        ("Next observation after end", after),
    ]:
        if part.empty:
            print(f"{label}: Not available")
            continue

        row = part.iloc[0]
        print(
            f"{label}: {row['timestamp']} | "
            f"sample_count={row['sample_count']}"
        )

    if not before.empty and not during_start.empty:
        gap = (
            during_start.iloc[0]["timestamp"]
            - before.iloc[0]["timestamp"]
        ).total_seconds() / 60
        print(f"Gap before episode: {gap:.1f} minutes")

    if not during_end.empty and not after.empty:
        gap = (
            after.iloc[0]["timestamp"]
            - during_end.iloc[0]["timestamp"]
        ).total_seconds() / 60
        print(f"Gap after episode: {gap:.1f} minutes")

print("\nDATA GAP CHECK COMPLETE")
