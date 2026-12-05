
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  Activity,
  Disc3,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';

import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';

import { BearingPredictionPanel } from '../components/bearing/BearingPredictionPanel';

import {
  BEARING_DIAGNOSTICS,
  BEARING_TREND_DATA,
} from '../data/demoData';

export function BearingIntelligencePage() {
  const normalSampleCount = BEARING_DIAGNOSTICS.filter(
    (b) => b.stage === 'Normal',
  ).length;

  const peakBpfo = Math.max(
    ...BEARING_DIAGNOSTICS.map((b) => b.bpfoMmS),
  );

  const peakTemp = Math.max(
    ...BEARING_DIAGNOSTICS.map((b) => b.tempC),
  );

  return (
    <div className="space-y-6">

      {/* REAL CWRU BEARING PREDICTION */}
      <BearingPredictionPanel />

      {/* EXISTING DEMO KPI CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <KpiCard
          label="Fleet Bearings (Est.)"
          value={48}
          helperText={`Est. across 24 machines (${BEARING_DIAGNOSTICS.length} sampled below)`}
          icon={Disc3}
          tone="blue"
          badgeText="ESTIMATE"
        />

        <KpiCard
          label="Sample Healthy Bearings"
          value={`${normalSampleCount} / ${BEARING_DIAGNOSTICS.length}`}
          helperText="Fleet est: 42 / 48 (illustrative)"
          icon={ShieldCheck}
          tone="emerald"
        />

        <KpiCard
          label="Peak Sample BPFO"
          value={`${peakBpfo.toFixed(1)} mm/s`}
          helperText="CNC-04 outer race envelope"
          icon={Activity}
          tone="rose"
        />

        <KpiCard
          label="Max Sample Temp"
          value={`${peakTemp.toFixed(1)} °C`}
          helperText="CNC-04 Spindle Front"
          icon={Thermometer}
          tone="amber"
        />

      </div>

      {/* EXISTING VIBRATION TREND CHART */}
      <Card
        title="6-Week Bearing Vibration Envelope Trend"
        subtitle="Illustrative RMS velocity (mm/s) vs. reference baseline (ISO 10816-3 Group 2: 15–300 kW, rigid mount)"
        action={<DemoBadge />}
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={BEARING_TREND_DATA}
              margin={{
                top: 10,
                right: 16,
                left: -12,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="week"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                unit=" mm/s"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  `${value ?? 0} mm/s (Demo)`,
                  undefined,
                ]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: '12px',
                  paddingTop: '8px',
                }}
              />

              <Line
                type="monotone"
                dataKey="spindleFront"
                name="CNC-04 Spindle Front"
                stroke="#EF4444"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />

              <Line
                type="monotone"
                dataKey="gearboxDrive"
                name="PMP-07 Drive End"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />

              <Line
                type="monotone"
                dataKey="baseline"
                name="ISO 10816-3 Group 2 Ref (1.4 mm/s)"
                stroke="#94A3B8"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />

            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* EXISTING BEARING DIAGNOSTICS TABLE */}
      <Card
        title="Bearing Fault Stage Diagnostics"
        subtitle={`${BEARING_DIAGNOSTICS.length} detailed sample records (fleet totals of 48 / 42 above are illustrative estimates)`}
        padding="none"
        action={<DemoBadge />}
      >
        <div
          className="table-scroll-region"
          tabIndex={0}
          role="region"
          aria-label="Bearing diagnostics table"
        >
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">

            <thead>
              <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">

                <th scope="col" className="px-5 py-3">
                  Machine
                </th>

                <th scope="col" className="px-5 py-3">
                  Bearing Position
                </th>

                <th scope="col" className="px-5 py-3">
                  Stage
                </th>

                <th scope="col" className="px-5 py-3">
                  Health Index
                </th>

                <th scope="col" className="px-5 py-3">
                  BPFO
                </th>

                <th scope="col" className="px-5 py-3">
                  BPFI
                </th>

                <th scope="col" className="px-5 py-3">
                  Temp
                </th>

              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {BEARING_DIAGNOSTICS.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80"
                >

                  <th
                    scope="row"
                    className="px-5 py-3.5 font-mono text-xs font-semibold text-[#2563EB]"
                  >
                    {row.machineId}
                  </th>

                  <td className="px-5 py-3.5 font-medium text-[#172033]">
                    {row.bearingPosition}
                  </td>

                  <td className="px-5 py-3.5">
                    <StatusBadge status={row.stage} />
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-[#172033]">
                    {row.healthIndex}%
                  </td>

                  <td className="px-5 py-3.5 text-slate-700">
                    {row.bpfoMmS.toFixed(1)} mm/s
                  </td>

                  <td className="px-5 py-3.5 text-slate-700">
                    {row.bpfiMmS.toFixed(1)} mm/s
                  </td>

                  <td className="px-5 py-3.5 text-slate-700">
                    {row.tempC.toFixed(1)} °C
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}
