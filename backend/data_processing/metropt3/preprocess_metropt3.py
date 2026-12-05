
from pathlib import Path
import pandas as pd

# --------------------------------------------------
# FACTORYOS - METROPT-3 PREPROCESSING PIPELINE
# --------------------------------------------------

INPUT_FILE = Path(
    "data/raw/metropt3/MetroPT3(AirCompressor).csv"
)

OUTPUT_DIR = Path("data/processed/metropt3")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

CONTINUOUS_SENSORS = [
    "TP2",
    "TP3",
    "H1",
    "DV_pressure",
    "Reservoirs",
    "Oil_temperature",
    "Motor_current",
]

STATE_SIGNALS = [
    "COMP",
    "DV_eletric",
    "Towers",
    "MPG",
    "LPS",
    "Pressure_switch",
    "Oil_level",
    "Caudal_impulses",
]

# Previously identified reported event periods.
# These are event-period markers, not row-level failure labels.
EVENTS = [
    (
        "Air_Leak_1",
        "2020-04-18 00:00:00",
        "2020-04-18 23:59:00",
    ),
    (
        "Air_Leak_2",
        "2020-05-29 23:30:00",
        "2020-05-30 06:00:00",
    ),
    (
        "Air_Leak_3",
        "2020-06-05 10:00:00",
        "2020-06-07 14:30:00",
    ),
    (
        "Air_Leak_4",
        "2020-07-15 14:30:00",
        "2020-07-15 19:00:00",
    ),
]


def main():
    print("=" * 70)
    print("FACTORYOS - METROPT-3 PREPROCESSING")
    print("=" * 70)

    # 1. Load and validate raw data
    print("\n1. Loading raw dataset...")

    df = pd.read_csv(INPUT_FILE, low_memory=False)

    df["timestamp"] = pd.to_datetime(
        df["timestamp"], errors="coerce"
    )

    if df["timestamp"].isna().any():
        raise ValueError("Invalid timestamps found.")

    if df["timestamp"].duplicated().any():
        raise ValueError("Duplicate timestamps found.")

    required_columns = CONTINUOUS_SENSORS + STATE_SIGNALS

    missing_columns = [
        col for col in required_columns if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    df = df.sort_values("timestamp").reset_index(drop=True)

    print("Raw records:", len(df))
    print("Date range:", df["timestamp"].min(), "to", df["timestamp"].max())

    # 2. Convert sensor columns to numeric
    print("\n2. Validating sensor values...")

    for col in required_columns:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    if df[required_columns].isna().any().any():
        raise ValueError(
            "Missing or invalid sensor values found after conversion."
        )

    # Verify operating-state columns are binary
    for col in STATE_SIGNALS:
        values = set(df[col].unique())

        if not values.issubset({0, 1, 0.0, 1.0}):
            raise ValueError(
                f"{col} contains unexpected values: {values}"
            )

    # 3. Aggregate into one-minute windows
    print("\n3. Creating one-minute sensor features...")

    indexed = df.set_index("timestamp")

    aggregation = {}

    # Continuous sensor statistics
    for col in CONTINUOUS_SENSORS:
        aggregation[col] = ["mean", "std", "min", "max"]

    # Operating-state duty fraction and final observed state
    for col in STATE_SIGNALS:
        aggregation[col] = ["mean", "last"]

    minute_features = indexed[
        CONTINUOUS_SENSORS + STATE_SIGNALS
    ].resample("1min").agg(aggregation)

    # Flatten multi-level column names
    minute_features.columns = [
        f"{col}_{stat}"
        for col, stat in minute_features.columns
    ]

    # Count raw observations in each minute
    sample_count = (
        indexed["TP2"]
        .resample("1min")
        .count()
        .rename("sample_count")
    )

    minute_features = minute_features.join(sample_count)

    # Remove empty minutes. Do not interpolate across long gaps.
    minute_features = minute_features[
        minute_features["sample_count"] > 0
    ].copy()

    # A one-sample minute has no measurable within-minute variation.
    std_columns = [
        f"{col}_std" for col in CONTINUOUS_SENSORS
    ]

    minute_features[std_columns] = (
        minute_features[std_columns].fillna(0)
    )

    print("One-minute records:", len(minute_features))
    print("Empty minutes excluded; no gap interpolation performed.")

    # 4. Add reported event-period markers
    print("\n4. Adding reported event-period markers...")

    minute_features["event_label"] = 0
    minute_features["event_name"] = "Unreported_period"

    for name, start, end in EVENTS:
        start = pd.Timestamp(start)
        end = pd.Timestamp(end)

        mask = minute_features.index.to_series().between(
            start, end
        )

        minute_features.loc[mask, "event_label"] = 1
        minute_features.loc[mask, "event_name"] = name

        print(f"{name}: {int(mask.sum())} minute records")

    # 5. Chronological split
    print("\n5. Creating chronological split...")

    split_date = pd.Timestamp("2020-03-01")

    minute_features["split"] = "test"
    minute_features.loc[
        minute_features.index < split_date, "split"
    ] = "train"

    # Event markers are metadata, not model input features.
    minute_features = minute_features.reset_index(
        names="timestamp"
    )

    # 6. Save outputs
    print("\n6. Saving processed datasets...")

    combined_file = (
        OUTPUT_DIR / "metropt3_features_1min.csv"
    )

    train_file = (
        OUTPUT_DIR / "metropt3_train_february.csv"
    )

    test_file = (
        OUTPUT_DIR / "metropt3_test_march_september.csv"
    )

    minute_features.to_csv(combined_file, index=False)

    train = minute_features[
        minute_features["split"] == "train"
    ]

    test = minute_features[
        minute_features["split"] == "test"
    ]

    train.to_csv(train_file, index=False)
    test.to_csv(test_file, index=False)

    # 7. Final validation summary
    print("\n" + "=" * 70)
    print("PREPROCESSING SUMMARY")
    print("=" * 70)

    print("Total processed minutes:", len(minute_features))
    print("Training minutes:", len(train))
    print("Testing minutes:", len(test))

    print("\nEvent-period distribution:")
    print(
        minute_features["event_name"]
        .value_counts()
        .to_string()
    )

    print("\nSample-count distribution:")
    print(
        minute_features["sample_count"]
        .describe()
        .round(2)
        .to_string()
    )

    print("\nMissing processed values:")
    print(
        int(minute_features.isna().sum().sum())
    )

    print("\nOutput files:")
    print(combined_file)
    print(train_file)
    print(test_file)

    print("\nMETROPT-3 PREPROCESSING COMPLETED")


if __name__ == "__main__":
    main()
