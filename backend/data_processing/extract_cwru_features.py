from pathlib import Path

import numpy as np
import pandas as pd
from scipy.io import loadmat
from scipy.stats import kurtosis, skew

RAW_DIR = Path("data/raw/cwru")
OUTPUT_DIR = Path("data/processed/cwru")
OUTPUT_FILE = OUTPUT_DIR / "cwru_features_16_recordings.csv"

SAMPLE_RATE = 12000
WINDOW_SIZE = 12000
HOP_SIZE = 6000

RECORDINGS = {
    97: ("Normal", 0),
    98: ("Normal", 1),
    99: ("Normal", 2),
    100: ("Normal", 3),

    105: ("Inner_Race", 0),
    106: ("Inner_Race", 1),
    107: ("Inner_Race", 2),
    108: ("Inner_Race", 3),

    118: ("Ball", 0),
    119: ("Ball", 1),
    120: ("Ball", 2),
    121: ("Ball", 3),

    130: ("Outer_Race", 0),
    131: ("Outer_Race", 1),
    132: ("Outer_Race", 2),
    133: ("Outer_Race", 3),
}


def extract_features(signal):
    signal = np.asarray(signal, dtype=np.float64)
    rms = np.sqrt(np.mean(signal ** 2))
    peak = np.max(np.abs(signal))

    centered = signal - np.mean(signal)
    spectrum = np.abs(np.fft.rfft(centered))
    frequencies = np.fft.rfftfreq(
        len(centered), d=1 / SAMPLE_RATE
    )
    power = spectrum ** 2

    dominant_frequency = (
        frequencies[np.argmax(spectrum[1:]) + 1]
    )
    spectral_centroid = (
        np.sum(frequencies * spectrum) / np.sum(spectrum)
        if np.sum(spectrum) > 0 else 0.0
    )

    features = {
        "mean": np.mean(signal),
        "std": np.std(signal),
        "rms": rms,
        "peak": peak,
        "peak_to_peak": np.ptp(signal),
        "crest_factor": peak / rms if rms > 0 else 0.0,
        "skewness": skew(signal),
        "kurtosis": kurtosis(signal, fisher=False),
        "dominant_frequency_hz": dominant_frequency,
        "spectral_centroid_hz": spectral_centroid,
    }

    total_power = np.sum(power)

    bands = [
        (0, 500),
        (500, 1500),
        (1500, 3000),
        (3000, 6000),
    ]

    for low, high in bands:
        mask = (frequencies >= low) & (frequencies < high)
        band_power = np.sum(power[mask])

        features[f"energy_{low}_{high}_hz"] = band_power
        features[f"relative_energy_{low}_{high}_hz"] = (
            band_power / total_power if total_power > 0 else 0.0
        )

    return features


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = []

    for recording_id, (condition, load_hp) in RECORDINGS.items():
        file_path = RAW_DIR / f"{recording_id}.mat"

        if not file_path.exists():
            raise FileNotFoundError(file_path)

        data = loadmat(file_path)

        # Select the exact signal belonging to this file.
        de_key = f"X{recording_id:03d}_DE_time"

        if de_key not in data:
            raise ValueError(
                f"Expected {de_key} not found in {file_path.name}"
            )

        signal = data[de_key].ravel()

        rpm_key = f"X{recording_id:03d}RPM"
        rpm = (
            int(data[rpm_key].ravel()[0])
            if rpm_key in data else np.nan
        )

        if not np.isfinite(signal).all():
            raise ValueError(
                f"Non-finite samples found in {file_path.name}"
            )

        window_count = 0

        for start in range(
            0, len(signal) - WINDOW_SIZE + 1, HOP_SIZE
        ):
            end = start + WINDOW_SIZE
            features = extract_features(signal[start:end])

            features.update({
                "source_file": file_path.name,
                "recording_id": recording_id,
                "condition": condition,
                "load_hp": load_hp,
                "rpm": rpm,
                "window_index": window_count,
                "start_sample": start,
                "end_sample": end,
                "sampling_rate_hz": SAMPLE_RATE,
            })

            rows.append(features)
            window_count += 1

        print(
            f"{file_path.name}: {window_count} windows | "
            f"{condition} | {load_hp} HP | RPM: {rpm}"
        )

    df = pd.DataFrame(rows)

    df.to_csv(OUTPUT_FILE, index=False)

    print("\nFEATURE EXTRACTION COMPLETED")
    print("Output:", OUTPUT_FILE)
    print("Dataset shape:", df.shape)

    print("\nClass distribution:")
    print(df["condition"].value_counts().to_string())

    print("\nLoad distribution:")
    print(
        df.groupby(["condition", "load_hp"])
        .size().to_string()
    )

    print("\nMissing values:", df.isna().sum().sum())


if __name__ == "__main__":
    main()
