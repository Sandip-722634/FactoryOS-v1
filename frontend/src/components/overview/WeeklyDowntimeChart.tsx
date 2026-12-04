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
import { WEEKLY_DOWNTIME_DATA } from '../../data/demoData';
import { Card } from '../ui/Card';
import { DemoBadge } from '../ui/DemoBadge';

export function WeeklyDowntimeChart() {
  return (
    <Card
      title="Weekly Downtime"
      subtitle="Sample planned vs. unplanned downtime hours (Mon–Sun)"
      action={<DemoBadge />}
    >
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={WEEKLY_DOWNTIME_DATA}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              unit="h"
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, name) => [
                `${value ?? 0} hrs (Demo)`,
                String(name ?? ''),
              ]}
              contentStyle={{
                borderRadius: '0.75rem',
                borderColor: '#E2E8F0',
                fontSize: '12px',
                color: '#172033',
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              iconType="circle"
            />
            <Bar
              dataKey="plannedHours"
              name="Planned Maintenance"
              fill="#2563EB"
              radius={[4, 4, 0, 0]}
              barSize={18}
            />
            <Bar
              dataKey="unplannedHours"
              name="Unplanned Stoppage"
              fill="#F59E0B"
              radius={[4, 4, 0, 0]}
              barSize={18}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
