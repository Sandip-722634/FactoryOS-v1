import {
  Activity,
  AlertOctagon,
  Cpu,
  Wrench,
} from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import type { DashboardOutletContext } from '../components/layout/DashboardLayout';
import { MachineOverviewTable } from '../components/overview/MachineOverviewTable';
import { MachineStatusChart } from '../components/overview/MachineStatusChart';
import { RecentAlertsList } from '../components/overview/RecentAlertsList';
import { WeeklyDowntimeChart } from '../components/overview/WeeklyDowntimeChart';
import { KpiCard } from '../components/ui/KpiCard';
import { OVERVIEW_KPIS } from '../data/demoData';

export function OverviewPage() {
  const { searchQuery, alerts, onAcknowledgeAlert } =
    useOutletContext<DashboardOutletContext>();

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-6">
      {/* Four Overview KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Machines"
          value={OVERVIEW_KPIS.totalMachines}
          helperText="Fleet total across 3 sample lines"
          icon={Cpu}
          tone="blue"
        />
        <KpiCard
          label="Running Machines"
          value={OVERVIEW_KPIS.runningMachines}
          helperText="75.0% active fleet utilization"
          icon={Activity}
          tone="emerald"
        />
        <KpiCard
          label="Under Maintenance"
          value={OVERVIEW_KPIS.underMaintenance}
          helperText="Scheduled preventive service"
          icon={Wrench}
          tone="amber"
        />
        <KpiCard
          label="Active Alerts"
          value={OVERVIEW_KPIS.activeAlerts}
          helperText={`${unacknowledgedCount} unacknowledged · 2 critical · 2 warning · 1 info`}
          icon={AlertOctagon}
          tone="rose"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MachineStatusChart />
        <WeeklyDowntimeChart />
      </div>

      {/* Recent Machine Alerts */}
      <RecentAlertsList
        alerts={alerts}
        onAcknowledgeAlert={onAcknowledgeAlert}
      />

      {/* Machine Overview Table */}
      <MachineOverviewTable searchQuery={searchQuery} />
    </div>
  );
}
