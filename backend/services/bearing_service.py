
from functools import lru_cache
from io import BytesIO
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy.io import loadmat

from backend.data_processing.extract_cwru_features import extract_features


PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODEL_FILE = (
    PROJECT_ROOT
    / "backend"
    / "models"
    / "cwru"
    / "bearing_fault_rf_final.joblib"
)

MAX_UPLOAD_BYTES = 25 * 1024 * 1024


@lru_cache(maxsize=1)
def load_bearing_model():
    if not MODEL_FILE.is_file():
        raise FileNotFoundError(
            f"CWRU model artifact not found: {MODEL_FILE}"
        )

    artifact = joblib.load(MODEL_FILE)

    required = [
        "model",
        "feature_columns",
        "sampling_rate_hz",
        "window_size",
        "hop_size",
    ]

    for key in required:
        if key not in artifact:
            raise ValueError(
                f"Model artifact is missing required field: {key}"
            )

    return artifact


def predict_bearing_signal(
    file_bytes: bytes,
    filename: str,
    signal_key: str | None = None,
):
    if not filename.lower().endswith(".mat"):
        raise ValueError("Only MATLAB .mat files are supported.")

    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise ValueError("File exceeds the 25 MB upload limit.")

    artifact = load_bearing_model()

    model = artifact["model"]
    feature_columns = artifact["feature_columns"]

    sample_rate = int(artifact["sampling_rate_hz"])
    window_size = int(artifact["window_size"])
    hop_size = int(artifact["hop_size"])

    if sample_rate != 12000:
        raise ValueError(
            "This model requires a 12,000 Hz sampling rate."
        )

    try:
        data = loadmat(BytesIO(file_bytes))
    except Exception as exc:
        raise ValueError(
            "Could not read the uploaded MATLAB file."
        ) from exc

    if signal_key:
        if signal_key not in data:
            raise ValueError(
                f"Signal key not found: {signal_key}"
            )

        selected_key = signal_key

    else:
        candidates = [
            key for key in data
            if key.endswith("_DE_time")
        ]

        if len(candidates) != 1:
            raise ValueError(
                "Expected exactly one Drive-End signal. "
                f"Found: {candidates}. Specify signal_key."
            )

        selected_key = candidates[0]

    signal = np.asarray(
        data[selected_key],
        dtype=np.float64
    ).ravel()

    if not np.isfinite(signal).all():
        raise ValueError(
            "Signal contains NaN or infinite values."
        )

    if len(signal) < window_size:
        raise ValueError(
            f"Signal is too short. At least "
            f"{window_size} samples are required."
        )

    predictions = []
    probabilities = []
    window_results = []

    for index, start in enumerate(
        range(
            0,
            len(signal) - window_size + 1,
            hop_size
        )
    ):
        window = signal[start:start + window_size]

        features = extract_features(window)

        feature_frame = pd.DataFrame(
            [features],
            columns=feature_columns
        )

        prediction = model.predict(feature_frame)[0]

        probability = model.predict_proba(
            feature_frame
        )[0]

        predictions.append(str(prediction))
        probabilities.append(probability)

        window_results.append({
            "window_index": index,
            "start_sample": start,
            "end_sample": start + window_size,
            "predicted_condition": str(prediction),
            "probabilities": {
                str(name): float(value)
                for name, value in zip(
                    model.classes_,
                    probability
                )
            },
        })

    probability_array = np.asarray(probabilities)

    mean_probabilities = probability_array.mean(axis=0)

    class_names = [
        str(name) for name in model.classes_
    ]

    best_index = int(np.argmax(mean_probabilities))

    final_prediction = class_names[best_index]

    prediction_counts = pd.Series(
        predictions
    ).value_counts().to_dict()

    return {
        "status": "success",
        "asset_type": "bearing",
        "dataset": "CWRU Bearing Dataset",
        "input_file": Path(filename).name,
        "signal_channel": selected_key,
        "sampling_rate_hz": sample_rate,
        "windows_analyzed": len(predictions),
        "predicted_condition": final_prediction,
        "mean_model_probability_uncalibrated": float(
            mean_probabilities[best_index]
        ),
        "class_probabilities": {
            name: float(value)
            for name, value in zip(
                class_names,
                mean_probabilities
            )
        },
        "window_prediction_distribution": {
            str(name): int(count)
            for name, count in prediction_counts.items()
        },
        "window_predictions": window_results,
        "model_information": {
            "algorithm": "Random Forest",
            "feature_count": len(feature_columns),
            "training_recordings": 16,
            "training_windows": 504,
            "validation": (
                "Grouped cross-validation completed; "
                "external validation not completed."
            ),
        },
        "interpretation_note": (
            "Laboratory-dataset classification result. "
            "Not a confirmed diagnosis of an industrial machine. "
            "Mean model probabilities are not calibrated confidence scores."
        ),
    }
