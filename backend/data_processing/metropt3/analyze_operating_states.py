from pathlib import Path
import pandas as pd

FILE = Path("data/raw/metropt3/MetroPT3(AirCompressor).csv")
OUTPUT = Path("data/processed/metropt3")
OUTPUT.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(FILE, low_memory=False)
df["timestamp"] = pd.to_datetime(df["timestamp"])
df = df.sort_values("timestamp").reset_index(drop=True)

sensors = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Reservoirs", "Oil_temperature", "Motor_current"
]

states = [
    "COMP", "DV_eletric", "Towers", "MPG",
    "LPS", "Pressure_switch", "Oil_level",
    "Caudal_impulses"
]

print("=" * 70)
print("FACTORYOS - METROPT-3 OPERATING STATE ANALYSIS")
print("=" * 70)

# 1. Sensor statistics during compressor ON/OFF
print("\n1. SENSOR BEHAVIOUR: COMPRESSOR ON vs OFF")

for state in [0, 1]:
    subset = df[df["COMP"] == state]

    print(f"\nCOMP = {state}")
    print("Records:", len(subset))

    print(
        subset[sensors]
        .median()
        .round(3)
    )

# 2. Operating-state transition counts
print("\n2. OPERATING STATE TRANSITIONS")

for col in states:
    transitions = int(df[col].ne(df[col].shift()).sum() - 1)

    print(f"{col}: {transitions} transitions")

# 3. Rare operating states
print("\n3. RARE OPERATING STATES")

for col in states:
    counts = df[col].value_counts(normalize=True).sort_index() * 100

    print(f"\n{col}")
    print(counts.round(3).to_string())

# 4. Sensor correlation
print("\n4. SENSOR CORRELATION")

print(df[sensors].corr().round(3).to_string())

# 5. Time gap summary
print("\n5. TIME GAP SUMMARY")

time_diff = df["timestamp"].diff().dt.total_seconds()

print(time_diff.describe(percentiles=[0.5, 0.9, 0.95, 0.99]))

print("\nIntervals above 10 seconds:", int((time_diff > 10).sum()))

# 6. Save outputs
df[sensors + states].groupby("COMP").median().to_csv(
    OUTPUT / "compressor_on_off_sensor_medians.csv"
)

df[sensors].corr().to_csv(
    OUTPUT / "metropt3_sensor_correlation.csv"
)

print("\nAnalysis files saved in:", OUTPUT)
print("\nOPERATING STATE ANALYSIS COMPLETED")