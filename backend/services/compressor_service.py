from functools import lru_cache
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parents[2]

RESULTS_DIR = (
    PROJECT_ROOT
    / "backend"
    / "models"
    / "metropt3"
    / "rule_detector"
)

MINUTES_FILE = RESULTS_DIR / "minute_predictions.csv"
EPISODES_FILE = RESULTS_DIR / "detected_episodes.csv"


@lru_cache(maxsize=1)
def load_minute_predictions():
    if not MINUTES_FILE.exists():
        raise FileNotFoundError(
            f"MetroPT-3 predictions not found: {MINUTES_FILE}"
        )

    df = pd.read_csv(MINUTES_FILE, parse_dates=["timestamp"])

    required = {
        "timestamp",
        "event_name",
        "event_label",
        "COMP_mean",
        "COMP_last",
        "sample_count",
        "DV_pressure_mean",
        "Oil_temperature_mean",
        "pressure_flag",
        "temperature_flag",
    }

    missing = required - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing columns in minute_predictions.csv: {sorted(missing)}"
        )

    return df


@lru_cache(maxsize=1)
def load_detected_episodes():
    if not EPISODES_FILE.exists():
        raise FileNotFoundError(
            f"MetroPT-3 episodes not found: {EPISODES_FILE}"
        )

    df = pd.read_csv(EPISODES_FILE)

    required = {
        "detector",
        "start",
        "end",
        "observed_minutes",
        "elapsed_minutes",
        "event_name",
        "pressure_median",
        "temperature_median",
        "motor_current_median",
        "sample_count_median",
    }

    missing = required - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing columns in detected_episodes.csv: {sorted(missing)}"
        )

    return df


def clean_records(df):
    cleaned = df.astype(object).where(pd.notna(df), None)
    return cleaned.to_dict(orient="records")


def get_compressor_summary():
    df = load_minute_predictions()

    stable_comp0 = (
        (df["COMP_mean"] == 0)
        & (df["COMP_last"] == 0)
    )

    pressure_flags = df["pressure_flag"].astype(bool)
    temperature_flags = df["temperature_flag"].astype(bool)

    event_rows = df[df["event_label"].astype(bool)]

    event_markers = (
        event_rows.groupby("event_name")
        .size()
        .to_dict()
    )

    return {
        "status": "success",
        "asset_type": "compressor",
        "dataset": "MetroPT-3 Air Compressor Dataset",
        "analysis_status": "experimental",
        "data_type": "historical_precomputed_results",
        "records_analyzed": int(len(df)),
        "date_range": {
            "start": str(df["timestamp"].min()),
            "end": str(df["timestamp"].max()),
        },
        "stable_comp0_records": int(stable_comp0.sum()),
        "detector_statistics": {
            "pressure_flagged_minutes": int(pressure_flags.sum()),
            "temperature_flagged_minutes": int(temperature_flags.sum()),
            "combined_flagged_minutes": int(
                (pressure_flags | temperature_flags).sum()
            ),
            "stable_comp0_pressure_flagged_minutes": int(
                (pressure_flags & stable_comp0).sum()
            ),
            "stable_comp0_temperature_flagged_minutes": int(
                (temperature_flags & stable_comp0).sum()
            ),
            "stable_comp0_combined_flagged_minutes": int(
                ((pressure_flags | temperature_flags) & stable_comp0).sum()
            ),
        },
        "reported_event_marker_minutes": {
            str(key): int(value)
            for key, value in event_markers.items()
        },
        "limitations": [
            "Experimental rule-based detection.",
            "Historical dataset results, not live sensor readings.",
            "Unreported periods are not verified healthy periods.",
            "Detection flags are not confirmed machine-failure diagnoses.",
        ],
    }


def get_compressor_episodes(detector=None):
    df = load_detected_episodes()

    if detector:
        detector = detector.strip().lower()

        if detector not in {"pressure", "temperature"}:
            raise ValueError(
                "detector must be either 'pressure' or 'temperature'"
            )

        df = df[
            df["detector"].astype(str).str.lower() == detector
        ]

    return {
        "status": "success",
        "asset_type": "compressor",
        "analysis_status": "experimental",
        "total_episodes": int(len(df)),
        "episodes": clean_records(df),
        "note": (
            "These are historical rule-detector episodes, "
            "not confirmed machine failures."
        ),
    }