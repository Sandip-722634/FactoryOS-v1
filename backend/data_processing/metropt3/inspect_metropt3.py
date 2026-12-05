from pathlib import Path
import pandas as pd

FILE = Path("data/raw/metropt3/MetroPT3(AirCompressor).csv")

print("=" * 65)
print("FACTORYOS - METROPT-3 DATASET INSPECTION")
print("=" * 65)

if not FILE.exists():
    raise FileNotFoundError(FILE)

print("\nFile size (MB):", round(FILE.stat().st_size / (1024**2), 2))

# Read in chunks to avoid loading the entire dataset into memory.
chunksize = 100000
total_rows = 0
missing_counts = None
numeric_min = None
numeric_max = None
first_chunk = True
time_columns = []

for chunk in pd.read_csv(FILE, chunksize=chunksize, low_memory=False):
    total_rows += len(chunk)

    if first_chunk:
        print("\nCOLUMNS:")
        print(chunk.columns.tolist())

        print("\nDATA TYPES:")
        print(chunk.dtypes.to_string())

        print("\nFIRST 5 ROWS:")
        print(chunk.head().to_string(index=False))

        time_columns = [
            c for c in chunk.columns
            if "time" in c.lower() or "date" in c.lower()
        ]

        missing_counts = pd.Series(0, index=chunk.columns)
        numeric_min = {}
        numeric_max = {}

        first_chunk = False

    missing_counts += chunk.isna().sum()

    numeric = chunk.select_dtypes(include="number")

    for col in numeric.columns:
        low = numeric[col].min()
        high = numeric[col].max()

        if pd.notna(low):
            numeric_min[col] = min(numeric_min.get(col, low), low)

        if pd.notna(high):
            numeric_max[col] = max(numeric_max.get(col, high), high)

    if time_columns:
        for col in time_columns:
            values = pd.to_datetime(chunk[col], errors="coerce")
            valid = values.dropna()

            if len(valid):
                if "time_min" not in locals():
                    time_min = valid.min()
                    time_max = valid.max()
                else:
                    time_min = min(time_min, valid.min())
                    time_max = max(time_max, valid.max())

print("\n" + "=" * 65)
print("DATASET SUMMARY")
print("=" * 65)

print("Total records:", total_rows)
print("Timestamp columns:", time_columns)

if time_columns and "time_min" in locals():
    print("First timestamp:", time_min)
    print("Last timestamp:", time_max)

print("\nMISSING VALUES:")
print(missing_counts.to_string())

print("\nNUMERIC SENSOR RANGES:")
for col in numeric_min:
    print(
        f"{col}: min={numeric_min[col]}, "
        f"max={numeric_max[col]}"
    )

print("\nInspection completed.")
