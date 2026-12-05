import argparse
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy.io import loadmat

from extract_cwru_features import extract_features

MODEL_FILE = Path("backend/models/cwru/bearing_fault_rf_final.joblib")
OUTPUT_DIR = Path("backend/models/cwru")


def get_signal(data, signal_key=None):
    if signal_key:
        if signal_key not in data:
            raise ValueError(f"Signal key not found: {signal_key}")
        return np.asarray(data[signal_key]).ravel(), signal_key

    candidates = [
        key for key in data
        if key.endswith("_DE_time")
    ]

    if len(candidates) != 1:
        raise ValueError(
            f"Expected exactly one Drive-End signal, found {candidates}. "
            "Specify the correct signal using --signal-key."
        )

    key = candidates[0]
    return np.asarray(data[key]).ravel(), key


def main():
    parser = argparse.ArgumentParser(
        description="FactoryOS CWRU bearing fault inference"
    )
    parser.add_argument(
        "--file",
        required=True,
        help="Path to a new MATLAB .mat vibration recording"
    )
    parser.add_argument(
        "--signal-key",
        default=None,
        help="Exact MATLAB signal variable name if multiple signals exist"
    )

    args = parser.parse_args()

    input_file = Path(args.file)

    if not input_file.exists():
        raise FileNotFoundError(input_file)

    if not MODEL_FILE.exists():
        raise FileNotFoundError(MODEL_FILE)

    artifact = joblib.load(MODEL_FILE)
    model = artifact["model"]
    feature_columns = artifact["feature_columns"]

    sample_rate = artifact["sampling_rate_hz"]
    window_size = artifact["window_size"]
    hop_size = artifact["hop_size"]

    data = loadmat(input_file)
    signal, signal_key = get_signal(data, args.signal_key)

    if not np.isfinite(signal).all():
        raise ValueError("Input signal contains NaN or infinite values.")

    if len(signal) < window_size:
        raise ValueError(
            f"Signal is too short. Need at least {window_size} samples."
        )

    predictions = []
    probabilities = []

    for index, start in enumerate(
        range(0, len(signal) - window_size + 1, hop_size)
    ):
        window = signal[start:start + window_size]

        features = extract_features(window)
        feature_frame = pd.DataFrame(
            [features],
            columns=feature_columns
        )

        prediction = model.predict(feature_frame)[0]
        probability = model.predict_proba(feature_frame)[0]

        predictions.append(prediction)
        probabilities.append(probability)

    probability_array = np.asarray(probabilities)
    mean_probabilities = probability_array.mean(axis=0)

    class_names = model.classes_
    best_index = int(np.argmax(mean_probabilities))

    final_prediction = class_names[best_index]
    confidence = float(mean_probabilities[best_index])

    print("\n========== FACTORYOS BEARING INTELLIGENCE ==========")
    print("Input file:", input_file.name)
    print("Signal channel:", signal_key)
    print("Sampling rate:", sample_rate, "Hz")
    print("Windows analyzed:", len(predictions))

    print("\nOverall predicted condition:", final_prediction)
    print("Mean model probability:", f"{confidence * 100:.2f}%")

    print("\nClass probabilities:")
    for name, probability in zip(class_names, mean_probabilities):
        print(f"{name}: {probability * 100:.2f}%")

    print("\nWindow prediction distribution:")
    print(
        pd.Series(predictions)
        .value_counts()
        .to_string()
    )

    result = pd.DataFrame({
        "window_index": range(len(predictions)),
        "predicted_condition": predictions,
        "start_sample": [
            i * hop_size for i in range(len(predictions))
        ],
        "end_sample": [
            i * hop_size + window_size
            for i in range(len(predictions))
        ],
    })

    for i, name in enumerate(class_names):
        result[f"probability_{name}"] = probability_array[:, i]

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    output_file = OUTPUT_DIR / f"{input_file.stem}_predictions.csv"
    result.to_csv(output_file, index=False)

    print("\nWindow predictions saved:", output_file)
    print("\nInference completed.")


if __name__ == "__main__":
    main()
