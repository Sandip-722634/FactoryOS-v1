from pathlib import Path
import pandas as pd

FILE = Path("data/raw/metropt3/MetroPT3(AirCompressor).csv")

print("=" * 70)
print("FACTORYOS - METROPT-3 DATA QUALITY PROFILE")
print("=" * 70)

df = pd.read_csv(FILE, low_memory=False)

# 1. Timestamp validation
df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
df = df.sort_values("timestamp")

print("\n1. TIMESTAMP ANALYSIS")
print("Invalid timestamps:", df["timestamp"].isna().sum())
print("Duplicate timestamps:", df["timestamp"].duplicated().sum())

time_diff = df["timestamp"].diff().dt.total_seconds()

print("\nTime interval distribution (seconds):")
print(time_diff.value_counts().head(10))

print("\nTime gaps greater than 10 seconds:")
print((time_diff > 10).sum())

print("\nNon-positive time intervals:")
print((time_diff <= 0).sum())

# 2. Index validation
print("\n2. INDEX ANALYSIS")
index_diff = df["Unnamed: 0"].diff()

print("Index difference distribution:")
print(index_diff.value_counts().head(10))

print("Index duplicates:", df["Unnamed: 0"].duplicated().sum())

# 3. Binary operating-state columns
binary_cols = [
    "COMP", "DV_eletric", "Towers",
    "MPG", "LPS", "Pressure_switch",
    "Oil_level", "Caudal_impulses"
]

print("\n3. OPERATING-STATE DISTRIBUTIONS")

for col in binary_cols:
    print(f"\n{col}")
    print(df[col].value_counts(dropna=False))
    print("Unique values:", sorted(df[col].dropna().unique()))

# 4. Continuous sensor statistics
sensor_cols = [
    "TP2", "TP3", "H1", "DV_pressure",
    "Reservoirs", "Oil_temperature", "Motor_current"
]

print("\n4. SENSOR STATISTICS")
print(
    df[sensor_cols].describe(
        percentiles=[0.01, 0.05, 0.25, 0.50, 0.75, 0.95, 0.99]
    ).T.round(4)
)

# 5. Duplicate complete records
print("\n5. DUPLICATE RECORD ANALYSIS")
print("Duplicate complete rows:", df.duplicated().sum())

# 6. Correlation
print("\n6. SENSOR CORRELATION")
print(df[sensor_cols].corr().round(3))

# 7. Save profile output
output = Path("data/processed/metropt3")
output.mkdir(parents=True, exist_ok=True)

df[sensor_cols].describe(
    percentiles=[0.01, 0.05, 0.25, 0.50, 0.75, 0.95, 0.99]
).T.to_csv(output / "sensor_statistics.csv")

print("\nProfile saved to:", output / "sensor_statistics.csv")
print("\nMETROPT-3 PROFILE COMPLETED")