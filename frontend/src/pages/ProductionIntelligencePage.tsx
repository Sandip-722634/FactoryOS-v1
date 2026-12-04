import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Factory, Gauge, PackageCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { PRODUCTION_SHIFT_DATA } from '../data/demoData';

function computeShiftOeePct(
  availabilityPct: number,
  performancePct: number,
  qualityPct: number,
): number {
  return (
    (availabilityPct / 100) * (performancePct / 100) * (qualityPct / 100) * 100
  );
}

export function ProductionIntelligencePage() {
  const shiftRows = PRODUCTION_SHIFT_DATA.map((row) => ({
    ...row,
    oeePct: computeShiftOeePct(
      row.availabilityPct,
      row.performancePct,
      row.qualityPct,
    ),
  }));

  const plantSimpleAvgOee =
    shiftRows.reduce((sum, s) => sum + s.oeePct, 0) / shiftRows.length;

  const totalUnits = shiftRows.reduce((sum, s) => sum + s.unitsProduced, 0);
  const totalTarget = shiftRows.reduce((sum, s) => sum + s.targetUnits, 0);
  const targetAttainmentPct = ((totalUnits / totalTarget) * 100).toFixed(1);
  const avgQualityPct = (
    shiftRows.reduce((sum, s) => sum + s.qualityPct, 0) / shiftRows.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Plant OEE (Simple Shift Avg)"
          value={`${plantSimpleAvgOee.toFixed(1)}%`}
          helperText="Mean of 3 shift OEEs (A × P × Q)"
          icon={Gauge}
          tone="blue"
        />
        <KpiCard
          label="Daily Output"
          value={`${totalUnits.toLocaleString()} units`}
          helperText={`${targetAttainmentPct}% of ${totalTarget.toLocaleString()} unit target`}
          icon={PackageCheck}
          tone="emerald"
        />
        <KpiCard
          label="Shifts Tracked (Demo)"
          value={`${shiftRows.length} shifts`}
          helperText="Sample 24-hr schedule"
          icon={Factory}
          tone="blue"
        />
        <KpiCard
          label="Avg Shift Quality"
          value={`${avgQualityPct}%`}
          helperText="Simple 3-shift quality mean"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <Card
        title="Shift Throughput vs. Target"
        subtitle="Illustrative shift unit output (DEMO DATA)"
        action={<DemoBadge />}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={shiftRows}
              margin={{ top: 10, right: 16, left: -8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="shift"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value ?? 0} units (Demo)`, undefined]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="unitsProduced"
                name="Units Produced"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
              <Bar
                dataKey="targetUnits"
                name="Shift Target"
                fill="#CBD5E1"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="Shift OEE Breakdown (Availability × Performance × Quality)"
        subtitle="Plant OEE is calculated strictly as the simple unweighted average of the 3 shift OEE values"
        padding="none"
        action={<DemoBadge />}
      >
        <div
          className="table-scroll-region"
          tabIndex={0}
          role="region"
          aria-label="Shift OEE calculation table"
        >
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th scope="col" className="px-5 py-3">Shift</th>
                <th scope="col" className="px-5 py-3">Availability</th>
                <th scope="col" className="px-5 py-3">Performance</th>
                <th scope="col" className="px-5 py-3">Quality</th>
                <th scope="col" className="px-5 py-3">OEE (A × P × Q)</th>
                <th scope="col" className="px-5 py-3">Output / Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shiftRows.map((row) => (
                <tr key={row.shift} className="hover:bg-slate-50/80">
                  <th
                    scope="row"
                    className="px-5 py-3.5 font-medium text-[#172033]"
                  >
                    {row.shift}
                  </th>
                  <td className="px-5 py-3.5 text-slate-700">
                    {row.availabilityPct.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {row.performancePct.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {row.qualityPct.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#2563EB]">
                    {row.oeePct.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {row.unitsProduced.toLocaleString()} /{' '}
                    {row.targetUnits.toLocaleString()}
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
