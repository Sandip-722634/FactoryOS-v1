
const API_BASE_URL = 'http://127.0.0.1:8000';

export interface BearingPrediction {
    status: string;
    filename?: string;
    signal_key?: string;
    sampling_rate_hz?: number;
    windows_analyzed?: number;
    overall_prediction?: string;
    predicted_class?: string;
    mean_model_probability?: number;
    class_probabilities?: Record<string, number>;
    window_predictions?: Array<Record<string, unknown>>;
    interpretation_note?: string;
    note?: string;
    [key: string]: unknown;
}

export async function predictBearing(
    file: File,
): Promise<BearingPrediction> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(
        `${API_BASE_URL}/api/bearing/predict`,
        {
            method: 'POST',
            body: formData,
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.detail || `API request failed: ${response.status}`,
        );
    }

    return result as BearingPrediction;
}
