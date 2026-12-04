import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Gauge, TrendingDown, Zap } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { ENERGY_DAILY_DATA } from '../data/demoData';

export function EnergyAnalyticsPage() {
  const totalConsumption = ENERGY_DAILY_DATA.reduce(
    (sum, d) => sum + d.consumptionKwh,
    0,
  );
  const totalBaseline = ENERGY_DAILY_DATA.reduce(
    (sum, d) => sum + d.baselineKwh,
    0,
  );
  const varianceKwh = totalBaseline - totalConsumption;
  const pctBelowBaseline = ((varianceKwh / totalBaseline) * 100).toFixed(1);

  const peakDay = ENERGY_DAILY_DATA.reduce((max, d) =>
    d.consumptionKwh > max.consumptionKwh ? d : max,
  );
  const lowestDay = ENERGY_DAILY_DATA.reduce((min, d) =>
    d.consumptionKwh < min.consumptionKwh ? d : min,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Weekly Energy Use"
          value={`${totalConsumption.toLocaleString()} kWh`}
          helperText={`${pctBelowBaseline}% below sample baseline`}
          icon={Zap}
          tone="blue"
        />
        <KpiCard
          label="Weekly Sample Baseline"
          value={`${totalBaseline.toLocaleString()} kWh`}
          helperText={`${varianceKwh.toLocaleString()} kWh below baseline`}
          icon={TrendingDown}
          tone="emerald"
        />
        <KpiCard
          label="Peak Day Usage"
          value={`${peakDay.consumptionKwh.toLocaleString()} kWh`}
          helperText={`${peakDay.day} · highest daily sample`}
          icon={Gauge}
          tone="amber"
        />
        <KpiCard
          label="Lowest Day Usage"
          value={`${lowestDay.consumptionKwh.toLocaleString()} kWh`}
          helperText={`${lowestDay.day} · lowest daily sample`}
          icon={Calendar}
          tone="slate"
        />
      </div>

      <Card
        title="Daily Energy Consumption vs. Baseline"
        subtitle="Static illustrative 7-day kWh profile (all KPIs above derived from this dataset)"
        action={<DemoBadge />}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={ENERGY_DAILY_DATA}
              margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="day"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                unit=" kWh"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value ?? 0} kWh (Demo)`, undefined]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="baselineKwh"
                name="Baseline Target (Static Demo)"
                stroke="#94A3B8"
                fill="#F1F5F9"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="consumptionKwh"
                name="Sample Usage (Static Demo)"
                stroke="#2563EB"
                fill="#DBEAFE"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
