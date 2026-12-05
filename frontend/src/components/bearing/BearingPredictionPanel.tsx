
import { useState } from 'react';
import {
    Activity,
    AlertCircle,
    CheckCircle,
    Upload,
} from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000';

interface BearingPrediction {
    status: string;
    asset_type: string;
    dataset: string;
    input_file: string;
    signal_channel: string;
    sampling_rate_hz: number;
    windows_analyzed: number;
    predicted_condition: string;
    mean_model_probability_uncalibrated: number;
    class_probabilities: Record<string, number>;
    window_predictions: Array<Record<string, unknown>>;
    interpretation_note?: string;
}

export function BearingPredictionPanel() {
    const [file, setFile] = useState<File | null>(null);
    const [result, setResult] = useState<BearingPrediction | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handlePrediction() {
        if (!file) {
            setError('Please select a CWRU MATLAB .mat file.');
            return;
        }

        if (!file.name.toLowerCase().endsWith('.mat')) {
            setError('Only MATLAB .mat files are supported.');
            return;
        }

        if (file.size > 25 * 1024 * 1024) {
            setError('File size must not exceed 25 MB.');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(
                `${API_BASE_URL}/api/bearing/predict`,
                {
                    method: 'POST',
                    body: formData,
                },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || `Prediction failed: HTTP ${response.status}`,
                );
            }

            if (data.status !== 'success') {
                throw new Error('The backend did not return a successful prediction.');
            }

            setResult(data as BearingPrediction);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to connect to the FactoryOS API.',
            );
        } finally {
            setLoading(false);
        }
    }


    const probability = result?.mean_model_probability_uncalibrated;

    return (
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">

            <div>
                <div className="flex items-center gap-2">
                    <Activity className="text-blue-600" size={21} />
                    <h2 className="text-lg font-semibold text-slate-900">
                        CWRU Bearing Fault Prediction
                    </h2>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                    Upload a bearing vibration recording to run the trained
                    Random Forest classification model.
                </p>
            </div>

            <div className="rounded-lg border-2 border-dashed border-slate-300 p-5">
                <label className="flex cursor-pointer flex-col items-center gap-3 text-center">
                    <Upload size={30} className="text-slate-500" />

                    <span className="font-medium text-slate-700">
                        Select CWRU vibration file
                    </span>

                    <span className="text-xs text-slate-500">
                        MATLAB .mat format · Maximum 25 MB
                    </span>

                    <input
                        type="file"
                        accept=".mat"
                        className="block max-w-full text-sm"
                        onChange={(event) => {
                            setFile(event.target.files?.[0] ?? null);
                            setResult(null);
                            setError('');
                        }}
                    />
                </label>

                {file && (
                    <p className="mt-3 text-center text-sm font-medium text-blue-700">
                        Selected: {file.name}
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={handlePrediction}
                disabled={!file || loading}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? 'Analyzing vibration...' : 'Run Bearing Prediction'}
            </button>

            {error && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={18} className="shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {result && (
                <div className="space-y-5 rounded-lg border border-slate-200 p-4">

                    <div className="flex items-center gap-2 text-emerald-700">
                        <CheckCircle size={19} />
                        <span className="font-semibold">
                            Prediction completed successfully
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Predicted condition
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {result.predicted_condition}
                            </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Windows analyzed
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {result.windows_analyzed}
                            </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Mean model probability
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {typeof probability === 'number'
                                    ? `${(probability * 100).toFixed(2)}%`
                                    : 'Unavailable'}
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Input file</p>
                            <p className="mt-1 break-all text-sm font-medium">
                                {result.input_file}
                            </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Signal channel</p>
                            <p className="mt-1 break-all text-sm font-medium">
                                {result.signal_channel}
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="mb-3 text-sm font-semibold text-slate-700">
                            Class probabilities
                        </p>

                        <div className="space-y-3">
                            {Object.entries(result.class_probabilities).map(
                                ([name, value]) => (
                                    <div key={name}>
                                        <div className="mb-1 flex justify-between text-sm">
                                            <span className="font-medium text-slate-700">
                                                {name}
                                            </span>
                                            <span className="text-slate-600">
                                                {(value * 100).toFixed(2)}%
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-blue-600"
                                                style={{
                                                    width: `${Math.max(0, Math.min(100, value * 100))}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    <div className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                        Model probabilities are not calibrated real-world confidence
                        scores. This is a dataset-based prediction, not a confirmed
                        industrial diagnosis. The model has been validated on
                        recordings from the CWRU dataset, not independent industrial
                        machines.
                    </div>

                </div>
            )}
        </section>
    );
}
