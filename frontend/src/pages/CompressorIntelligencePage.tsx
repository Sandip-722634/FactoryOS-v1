
import { useEffect, useState } from 'react';
import {
    Activity,
    AlertTriangle,
    Clock,
    RefreshCw,
    Thermometer,
    Gauge,
} from 'lucide-react';

import { Card } from '../components/ui/Card';
import { KpiCard } from '../components/ui/KpiCard';

import {
    getCompressorSummary,
    getCompressorEpisodes,
    type CompressorSummary,
    type CompressorEpisode,
} from '../services/compressorApi';

type DetectorFilter = 'all' | 'pressure' | 'temperature';

export function CompressorIntelligencePage() {
    const [summary, setSummary] = useState<CompressorSummary | null>(null);
    const [episodes, setEpisodes] = useState<CompressorEpisode[]>([]);
    const [filter, setFilter] = useState<DetectorFilter>('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadData(selectedFilter: DetectorFilter) {
        setLoading(true);
        setError('');

        try {
            const [summaryData, episodeData] = await Promise.all([
                getCompressorSummary(),
                getCompressorEpisodes(
                    selectedFilter === 'all' ? undefined : selectedFilter,
                ),
            ]);

            setSummary(summaryData);
            setEpisodes(episodeData.episodes);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Unable to load compressor data.',
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadData(filter);
    }, [filter]);

    const stats = summary?.detector_statistics;

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Compressor Intelligence
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        MetroPT-3 historical air-compressor analysis
                    </p>
                </div>

                <button
                    onClick={() => void loadData(filter)}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-amber-800">
                    <AlertTriangle size={18} />
                    Experimental historical analysis
                </div>
                <p className="mt-1 text-sm text-amber-800">
                    These results come from precomputed MetroPT-3 historical data.
                    Detector flags are not confirmed machine failures. This page
                    is not connected to live compressor sensors.
                </p>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading && (
                <p className="text-sm text-slate-500">
                    Loading compressor analytics...
                </p>
            )}

            {summary && (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <KpiCard
                            label="Historical Records"
                            value={summary.records_analyzed.toLocaleString()}
                            helperText="March–September 2020 test period"
                            icon={Activity}
                            tone="blue"
                        />

                        <KpiCard
                            label="Pressure Flags"
                            value={stats?.pressure_flagged_minutes.toLocaleString() ?? '—'}
                            helperText="Flagged historical minutes"
                            icon={Gauge}
                            tone="rose"
                        />

                        <KpiCard
                            label="Temperature Flags"
                            value={stats?.temperature_flagged_minutes.toLocaleString() ?? '—'}
                            helperText="Flagged historical minutes"
                            icon={Thermometer}
                            tone="amber"
                        />

                        <KpiCard
                            label="Combined Flagged Minutes"
                            value={stats?.combined_flagged_minutes.toLocaleString() ?? '—'}
                            helperText="Union of pressure and temperature flags"
                            icon={AlertTriangle}
                            tone="blue"
                        />

                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                        <Card title="Dataset Information">
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Dataset</span>
                                    <span className="font-medium text-right">
                                        MetroPT-3
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Analysis status</span>
                                    <span className="font-semibold text-amber-700">
                                        Experimental
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Start</span>
                                    <span className="font-medium">
                                        {summary.date_range.start}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">End</span>
                                    <span className="font-medium">
                                        {summary.date_range.end}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Stable COMP=0 records</span>
                                    <span className="font-medium">
                                        {summary.stable_comp0_records.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </Card>

                        <Card title="Reported Air-Leak Event Markers">
                            <div className="space-y-3 text-sm">
                                {Object.entries(summary.reported_event_marker_minutes ?? {})
                                    .map(([name, count]) => (
                                        <div
                                            key={name}
                                            className="flex items-center justify-between"
                                        >
                                            <span className="text-slate-600">{name}</span>
                                            <span className="font-semibold text-slate-900">
                                                {count.toLocaleString()} minutes
                                            </span>
                                        </div>
                                    ))}
                            </div>
                            <p className="mt-3 text-xs text-slate-500">
                                These are reported event-period markers, not independently
                                confirmed minute-level failure labels.
                            </p>
                        </Card>

                    </div>

                    <Card title="Historical Anomaly Episodes">
                        <div className="mb-4 flex flex-wrap gap-2">
                            {(['all', 'pressure', 'temperature'] as const).map((value) => (
                                <button
                                    key={value}
                                    onClick={() => setFilter(value)}
                                    className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${filter === value
                                        ? 'bg-blue-600 text-white'
                                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    {value === 'all' ? 'All detectors' : value}
                                </button>
                            ))}
                        </div>

                        <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
                            <Clock size={16} />
                            {episodes.length} historical episodes found
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                                        <th className="px-4 py-3">Detector</th>
                                        <th className="px-4 py-3">Start</th>
                                        <th className="px-4 py-3">End</th>
                                        <th className="px-4 py-3">Duration</th>
                                        <th className="px-4 py-3">Event marker</th>
                                        <th className="px-4 py-3">Pressure median</th>
                                        <th className="px-4 py-3">Temperature median</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {episodes.map((episode, index) => (
                                        <tr key={`${episode.detector}-${episode.start}-${index}`}>
                                            <td className="px-4 py-3 font-semibold capitalize">
                                                {episode.detector}
                                            </td>

                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {episode.start}
                                            </td>

                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {episode.end}
                                            </td>

                                            <td className="px-4 py-3">
                                                {episode.observed_minutes} min
                                            </td>

                                            <td className="px-4 py-3">
                                                {episode.event_name.replaceAll('_', ' ')}
                                            </td>

                                            <td className="px-4 py-3">
                                                {episode.pressure_median.toFixed(3)}
                                            </td>

                                            <td className="px-4 py-3">
                                                {episode.temperature_median.toFixed(2)} °C
                                            </td>
                                        </tr>
                                    ))}

                                    {!episodes.length && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-8 text-center text-slate-500"
                                            >
                                                No episodes found for this detector.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <Card title="Analysis Limitations">
                        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
                            {summary.limitations.map((limitation) => (
                                <li key={limitation}>{limitation}</li>
                            ))}
                        </ul>
                    </Card>
                </>
            )}
        </div>
    );
}
