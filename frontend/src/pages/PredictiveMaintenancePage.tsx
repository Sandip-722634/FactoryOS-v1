import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrainCircuit, Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { PREDICTIVE_FORECASTS } from '../data/demoData';

export function PredictiveMaintenancePage() {
  const highRiskCount = PREDICTIVE_FORECASTS.filter(
    (f) => f.failureRiskPct > 70,
  ).length;
  const minRulDays = Math.min(...PREDICTIVE_FORECASTS.map((f) => f.rulDays));
  const avgConfidence = (
    PREDICTIVE_FORECASTS.reduce((sum, f) => sum + f.confidencePct, 0) /
    PREDICTIVE_FORECASTS.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="High-Risk Placeholders"
          value={highRiskCount}
          helperText="Simulated risk > 70% (no ML model)"
          icon={ShieldAlert}
          tone="rose"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="Shortest Est. RUL"
          value={`${minRulDays} days`}
          helperText="Simulated demo value (unverified)"
          icon={Clock}
          tone="amber"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="Avg Heuristic Score"
          value={`${avgConfidence}%`}
          helperText="Demo placeholder — no trained model"
          icon={BrainCircuit}
          tone="blue"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="Simulated Stops Avoided"
          value={4}
          helperText="Illustrative UI scenario only"
          icon={Sparkles}
          tone="emerald"
          badgeText="SIMULATED"
        />
      </div>

      <Card
        title="Component Failure Risk Comparison (Simulated)"
        subtitle="Illustrative placeholder scores (%) — no ML model trained or connected"
        action={<DemoBadge label="SIMULATED" />}
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={PREDICTIVE_FORECASTS}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="machineId"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                unit="%"
                domain={[0, 100]}
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value ?? 0}% risk (Demo)`, 'Failure Risk']}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="failureRiskPct"
                name="Failure Risk"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                barSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="Remaining Useful Life (RUL) Queue"
        subtitle="Prioritized predictive recommendations (DEMO DATA)"
        padding="none"
        action={<DemoBadge />}
      >
        <div className="table-scroll-region" tabIndex={0} role="region" aria-label="Predictive maintenance forecasts">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th scope="col" className="px-5 py-3">Machine</th>
                <th scope="col" className="px-5 py-3">Component</th>
                <th scope="col" className="px-5 py-3">Risk Score</th>
                <th scope="col" className="px-5 py-3">Est. RUL</th>
                <th scope="col" className="px-5 py-3">Confidence</th>
                <th scope="col" className="px-5 py-3">Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PREDICTIVE_FORECASTS.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <th scope="row" className="px-5 py-3.5 font-normal">
                    <span className="block font-mono text-xs font-semibold text-[#2563EB]">
                      {item.machineId}
                    </span>
                    <span className="font-medium text-[#172033]">
                      {item.machineName}
                    </span>
                  </th>
                  <td className="px-5 py-3.5 text-slate-700">{item.component}</td>
                  <td className="px-5 py-3.5 font-semibold text-rose-600">
                    {item.failureRiskPct}%
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#172033]">
                    {item.rulDays} days
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {item.confidencePct}%
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {item.recommendedAction}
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
