import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  MACHINE_STATUS_DISTRIBUTION,
  OVERVIEW_KPIS,
} from '../../data/demoData';
import { Card } from '../ui/Card';
import { DemoBadge } from '../ui/DemoBadge';

export function MachineStatusChart() {
  return (
    <Card
      title="Machine Status Distribution"
      subtitle="Illustrative fleet breakdown across 24 demo machines"
      action={<DemoBadge />}
    >
      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
        <div className="relative h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={MACHINE_STATUS_DISTRIBUTION}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={86}
                paddingAngle={3}
                strokeWidth={0}
              >
                {MACHINE_STATUS_DISTRIBUTION.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value ?? 0} machines (Demo)`, 'Count']}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                  color: '#172033',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#172033]">
              {OVERVIEW_KPIS.totalMachines}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Total Fleet
            </span>
          </div>
        </div>

        <ul className="space-y-3" aria-label="Machine status summary">
          {MACHINE_STATUS_DISTRIBUTION.map((item) => {
            const pct = Math.round(
              (item.count / OVERVIEW_KPIS.totalMachines) * 100,
            );
            return (
              <li
                key={item.status}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F7F9FC] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-[#172033]">
                    {item.status}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[#172033]">
                    {item.count}
                  </span>
                  <span className="ml-1.5 text-xs text-slate-500">
                    ({pct}%)
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
