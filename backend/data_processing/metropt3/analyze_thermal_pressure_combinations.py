
import pandas as pd

PATH = "data/processed/metropt3/metropt3_features_1min.csv"

df = pd.read_csv(PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

df = df[
    (df["event_name"] == "Unreported_period")
    & (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

# Exclude the March 29 episode itself from the comparison
march29 = (
    (df["timestamp"] >= "2020-03-29 11:04:00")
    & (df["timestamp"] <= "2020-03-29 16:57:00")
)

df = df[~march29].copy()

# Exclude reported Air Leak 4 date
df = df[df["timestamp"].dt.date != pd.Timestamp("2020-07-15").date()]

# Identify high-temperature records
df["high_temperature"] = (
    df["Oil_temperature_mean"] > 78
)

# Candidate sensor conditions
df["high_pressure"] = (
    df["DV_pressure_mean"] > 1.75
)

df["low_tp3"] = (
    df["TP3_mean"] < 8.50
)

df["low_motor_current"] = (
    df["Motor_current_mean"] < 5.60
)

high_temp = df[df["high_temperature"]].copy()

print("\nTHERMAL AND PRESSURE COMBINATION ANALYSIS")
print("=" * 65)

print("\nHigh-temperature records:", len(high_temp))

print("\nCondition combinations:")

conditions = {
    "Temperature only": high_temp[
        ~high_temp["high_pressure"]
    ],
    "Temperature + high pressure": high_temp[
        high_temp["high_pressure"]
    ],
    "Temperature + low TP3": high_temp[
        high_temp["low_tp3"]
    ],
    "Temperature + high pressure + low TP3": high_temp[
        high_temp["high_pressure"]
        & high_temp["low_tp3"]
    ],
}

for name, group in conditions.items():
    print(f"{name}: {len(group)} records")

print("\nDaily high-temperature summaries:")

if not high_temp.empty:
    high_temp["date"] = high_temp["timestamp"].dt.date

    summary = high_temp.groupby("date").agg(
        records=("timestamp", "count"),
        temperature=("Oil_temperature_mean", "median"),
        pressure=("DV_pressure_mean", "median"),
        TP3=("TP3_mean", "median"),
        current=("Motor_current_mean", "median"),
    )

    print(summary.round(3).to_string())

print("\nAnalysis completed.")
