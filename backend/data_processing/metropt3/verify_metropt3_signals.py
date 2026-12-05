from pathlib import Path
import pandas as pd

FILE = Path("data/raw/metropt3/MetroPT3(AirCompressor).csv")

df = pd.read_csv(FILE, low_memory=False)
df["timestamp"] = pd.to_datetime(df["timestamp"])

print("=" * 65)
print("FACTORYOS - METROPT-3 SIGNAL VERIFICATION")
print("=" * 65)

# 1. Check whether TP3 and Reservoirs are identical
print("\n1. TP3 vs RESERVOIRS")

difference = (df["TP3"] - df["Reservoirs"]).abs()

print("Exactly identical:", df["TP3"].equals(df["Reservoirs"]))
print("Maximum absolute difference:", difference.max())
print("Non-zero differences:", (difference > 0).sum())

# 2. Verify COMP operating-state behaviour
print("\n2. COMP STATE vs MOTOR CURRENT")

print(
    df.groupby("COMP")["Motor_current"]
    .agg(["count", "median", "mean", "min", "max"])
    .round(3)
)

# 3. Reported air-leak periods from UCI
events = [
    ("Air leak 1", "2020-04-18 00:00:00", "2020-04-18 23:59:00"),
    ("Air leak 2", "2020-05-29 23:30:00", "2020-05-30 06:00:00"),
    ("Air leak 3", "2020-06-05 10:00:00", "2020-06-07 14:30:00"),
    ("Air leak 4", "2020-07-15 14:30:00", "2020-07-15 19:00:00"),
]

sensors = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Oil_temperature", "Motor_current"
]

print("\n3. REPORTED AIR-LEAK EVENT PERIODS")

for name, start, end in events:
    start = pd.Timestamp(start)
    end = pd.Timestamp(end)

    subset = df[df["timestamp"].between(start, end)]

    print(f"\n{name}: {start} to {end}")
    print("Records:", len(subset))

    if len(subset):
        print(subset[sensors].median().round(3).to_string())

# 4. Data coverage
print("\n4. DATA COVERAGE")
print("First:", df["timestamp"].min())
print("Last:", df["timestamp"].max())

for name, start, end in events:
    start = pd.Timestamp(start)
    end = pd.Timestamp(end)

    available = df["timestamp"].between(start, end).sum()
    print(f"{name}: {available} records")

print("\nSIGNAL VERIFICATION COMPLETED")