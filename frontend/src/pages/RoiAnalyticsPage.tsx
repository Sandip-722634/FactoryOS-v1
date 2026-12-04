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
import { DollarSign, PiggyBank, TrendingUp, Wrench } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { ROI_MONTHLY_DATA } from '../data/demoData';

const SIMULATED_CAPEX_USD = 60000;

export function RoiAnalyticsPage() {
  const grossSavings = ROI_MONTHLY_DATA.reduce(
    (sum, m) => sum + m.avoidedDowntimeCost,
    0,
  );
  const totalMaintenanceSpend = ROI_MONTHLY_DATA.reduce(
    (sum, m) => sum + m.maintenanceCost,
    0,
  );
  const netSavings = grossSavings - totalMaintenanceSpend;
  const avgMonthlyNet = netSavings / ROI_MONTHLY_DATA.length;
  const paybackMonths = SIMULATED_CAPEX_USD / avgMonthlyNet;
  const sixMonthRoiPct =
    ((netSavings - SIMULATED_CAPEX_USD) / SIMULATED_CAPEX_USD) * 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="6-Mo Gross Savings"
          value={`$${grossSavings.toLocaleString()}`}
          helperText="Avoided downtime only (no double-count)"
          icon={DollarSign}
          tone="emerald"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="6-Mo Net Savings"
          value={`$${netSavings.toLocaleString()}`}
          helperText={`Gross $${grossSavings.toLocaleString()} − Maint. $${totalMaintenanceSpend.toLocaleString()}`}
          icon={TrendingUp}
          tone="blue"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="Estimated Payback"
          value={`${paybackMonths.toFixed(1)} mos`}
          helperText={`$${SIMULATED_CAPEX_USD.toLocaleString()} capex ÷ $${Math.round(avgMonthlyNet).toLocaleString()}/mo net`}
          icon={PiggyBank}
          tone="blue"
          badgeText="SIMULATED"
        />
        <KpiCard
          label="6-Mo Net ROI"
          value={`${sixMonthRoiPct.toFixed(1)}%`}
          helperText="(Net Savings − Capex) ÷ Capex"
          icon={Wrench}
          tone="emerald"
          badgeText="SIMULATED"
        />
      </div>

      <Card
        title="Avoided Downtime Value vs. Maintenance Spend"
        subtitle="Monthly illustrative financial impact in USD (DEMO DATA)"
        action={<DemoBadge />}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ROI_MONTHLY_DATA}
              margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="month"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [
                  `$${Number(value ?? 0).toLocaleString()} (Demo)`,
                  undefined,
                ]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="avoidedDowntimeCost"
                name="Gross Avoided Downtime"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                barSize={24}
              />
              <Bar
                dataKey="maintenanceCost"
                name="Maintenance Spend"
                fill="#94A3B8"
                radius={[6, 6, 0, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 rounded-lg border border-slate-200 bg-[#F7F9FC] p-4 text-xs text-slate-600">
          <p className="font-semibold text-[#172033]">
            Model Formulas &amp; Assumptions (SIMULATED — Illustrative Only)
          </p>
          <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            <li>
              <strong>Gross Savings:</strong> Σ Monthly Avoided Downtime = $
              {grossSavings.toLocaleString()} (maintenance spend is not added as
              a second savings line to avoid double-counting).
            </li>
            <li>
              <strong>Net Savings:</strong> Gross Savings − Σ Maintenance Spend
              ($
              {totalMaintenanceSpend.toLocaleString()}) = $
              {netSavings.toLocaleString()}.
            </li>
            <li>
              <strong>Payback Period:</strong> Assumed Capex ($
              {SIMULATED_CAPEX_USD.toLocaleString()}) ÷ Avg Monthly Net Savings
              ($
              {Math.round(avgMonthlyNet).toLocaleString()}/mo) ={' '}
              {paybackMonths.toFixed(1)} months.
            </li>
            <li>
              <strong>6-Month ROI:</strong> ((Net Savings − Capex) ÷ Capex) ×
              100 = {sixMonthRoiPct.toFixed(1)}%.
            </li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
