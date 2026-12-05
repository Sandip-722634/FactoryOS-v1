
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

print("\nDATASET SPLIT VERIFICATION")
print("=" * 55)

print("\nSplit counts:")
print(df["split"].value_counts().to_string())

print("\nSplit date ranges:")

for split, group in df.groupby("split"):
    print(
        f"{split}: "
        f"{group['timestamp'].min()} "
        f"to {group['timestamp'].max()}"
    )

print("\nMarch 2020 split distribution:")

march = df[df["timestamp"].dt.month == 3]

print(
    march.groupby("split").size().to_string()
)

print("\nMarch 29 records:")

day = df[df["timestamp"].dt.strftime("%Y-%m-%d") == "2020-03-29"]

print(day.groupby("split").size().to_string())

print("\nVerification completed.")
