
const API_BASE_URL = 'http://127.0.0.1:8000';

export interface CompressorEpisode {
    detector: string;
    start: string;
    end: string;
    observed_minutes: number;
    elapsed_minutes: number;
    event_name: string;
    pressure_median: number;
    temperature_median: number;
    motor_current_median: number;
    sample_count_median: number;
}

export interface CompressorSummary {
    status: string;
    asset_type: string;
    dataset: string;
    analysis_status: string;
    data_type: string;
    records_analyzed: number;

    date_range: {
        start: string;
        end: string;
    };

    stable_comp0_records: number;

    detector_statistics: {
        pressure_flagged_minutes: number;
        temperature_flagged_minutes: number;
        combined_flagged_minutes: number;
        stable_comp0_pressure_flagged_minutes: number;
        stable_comp0_temperature_flagged_minutes: number;
        stable_comp0_combined_flagged_minutes: number;
    };

    reported_event_marker_minutes: Record<string, number>;

    limitations: string[];
}

export interface CompressorEpisodesResponse {
    status: string;
    asset_type: string;
    analysis_status: string;
    total_episodes: number;
    episodes: CompressorEpisode[];
    note: string;
}

async function fetchApi<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || `API error: ${response.status}`,
        );
    }

    return data as T;
}

export function getCompressorSummary() {
    return fetchApi<CompressorSummary>(
        '/api/compressor/summary',
    );
}

export function getCompressorEpisodes(detector?: string) {
    const query = detector
        ? `?detector=${encodeURIComponent(detector)}`
        : '';

    return fetchApi<CompressorEpisodesResponse>(
        `/api/compressor/episodes${query}`,
    );
}
