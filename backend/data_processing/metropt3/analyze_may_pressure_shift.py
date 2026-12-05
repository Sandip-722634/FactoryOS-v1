
import pandas as pd

path = "data/processed/metropt3/metropt3_features_1min.csv"
df = pd.read_csv(path)

df["timestamp"] = pd.to_datetime(df["timestamp"])

# Unreported, stable COMP=0 minutes in the test period
d = df[
    (df["split"] == "test")
    & (df["event_name"] == "Unreported_period")
    & (df["COMP_mean"] == 0)
    & (df["COMP_last"] == 0)
].copy()

sensors = [
    "DV_pressure_mean",
    "TP2_mean",
    "TP3_mean",
    "H1_mean",
    "Reservoirs_mean",
    "Oil_temperature_mean",
    "Motor_current_mean",
]

d["month"] = d["timestamp"].dt.to_period("M")
d["day"] = d["timestamp"].dt.date

print("\nMONTHLY SENSOR COMPARISON")
print(
    d.groupby("month")[sensors]
    .agg(["median", "mean", "std"])
    .round(3)
    .to_string()
)

print("\nMAY DAILY PRESSURE PROFILE")
may = d[d["timestamp"].dt.month == 5]

print(
    may.groupby("day").agg(
        minutes=("DV_pressure_mean", "size"),
        pressure_median=("DV_pressure_mean", "median"),
        pressure_p90=("DV_pressure_mean", lambda x: x.quantile(0.9)),
        pressure_max=("DV_pressure_mean", "max"),
        temperature=("Oil_temperature_mean", "median"),
        motor_current=("Motor_current_mean", "median"),
    ).round(3).to_string()
)

print("\nMAY PRESSURE VALUE COUNTS")
print(
    pd.cut(
        may["DV_pressure_mean"],
        bins=[-1, 0, 0.5, 1.0, 1.5, 1.75, 2.0, 3.0, 10],
    ).value_counts().sort_index().to_string()
)
