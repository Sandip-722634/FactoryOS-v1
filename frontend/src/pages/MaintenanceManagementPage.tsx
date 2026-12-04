import { CalendarClock, CheckSquare, Clock, Wrench } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { WORK_ORDERS } from '../data/demoData';

export function MaintenanceManagementPage() {
  const activeOrders = WORK_ORDERS.filter((wo) => wo.status !== 'Completed');
  const completedOrders = WORK_ORDERS.filter(
    (wo) => wo.status === 'Completed',
  );
  const highPriorityActive = activeOrders.filter(
    (wo) => wo.priority === 'High',
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Open & Active Work Orders"
          value={activeOrders.length}
          helperText={`${highPriorityActive} high-priority task in sample queue`}
          icon={Wrench}
          tone="amber"
        />
        <KpiCard
          label="Completed Sample Orders"
          value={completedOrders.length}
          helperText={`${completedOrders.length} of ${WORK_ORDERS.length} WORK_ORDERS closed`}
          icon={CheckSquare}
          tone="emerald"
        />
        <KpiCard
          label="Mean Time To Repair (Est.)"
          value="2.4 hrs"
          helperText="Illustrative 30-day estimate (static)"
          icon={Clock}
          tone="blue"
          badgeText="ESTIMATE"
        />
        <KpiCard
          label="PM Compliance (Est.)"
          value="93%"
          helperText="Illustrative target benchmark (static)"
          icon={CalendarClock}
          tone="emerald"
          badgeText="ESTIMATE"
        />
      </div>

      <Card
        title="Maintenance Work Orders"
        subtitle={`Showing all ${WORK_ORDERS.length} sample CMMS records (${activeOrders.length} active, ${completedOrders.length} completed)`}
        padding="none"
        action={<DemoBadge />}
      >
        <div
          className="table-scroll-region"
          tabIndex={0}
          role="region"
          aria-label="Maintenance work orders table"
        >
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th scope="col" className="px-5 py-3">Work Order</th>
                <th scope="col" className="px-5 py-3">Machine</th>
                <th scope="col" className="px-5 py-3">Task</th>
                <th scope="col" className="px-5 py-3">Priority</th>
                <th scope="col" className="px-5 py-3">Status</th>
                <th scope="col" className="px-5 py-3">Assignee</th>
                <th scope="col" className="px-5 py-3">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {WORK_ORDERS.map((wo) => (
                <tr key={wo.id} className="hover:bg-slate-50/80">
                  <th
                    scope="row"
                    className="px-5 py-3.5 font-mono text-xs font-semibold text-[#172033]"
                  >
                    {wo.id}
                  </th>
                  <td className="px-5 py-3.5">
                    <span className="block font-mono text-xs font-semibold text-[#2563EB]">
                      {wo.machineId}
                    </span>
                    <span className="text-xs text-slate-600">{wo.machineName}</span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#172033]">
                    {wo.task}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={wo.priority} />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={wo.status} />
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{wo.assignee}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {wo.dueDate}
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
