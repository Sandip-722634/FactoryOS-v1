import { useId, useState } from 'react';
import { ArrowRight, Thermometer, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OVERVIEW_KPIS, DEMO_MACHINES } from '../../data/demoData';
import type { MachineStatus } from '../../types/factory';
import { Card } from '../ui/Card';
import { DemoBadge } from '../ui/DemoBadge';
import { StatusBadge } from '../ui/StatusBadge';

interface MachineOverviewTableProps {
  searchQuery: string;
}

const STATUS_FILTERS: Array<'All' | MachineStatus> = [
  'All',
  'Running',
  'Warning',
  'Under Maintenance',
  'Idle',
];

export function MachineOverviewTable({
  searchQuery,
}: MachineOverviewTableProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | MachineStatus>(
    'All',
  );
  const captionId = useId();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMachines = DEMO_MACHINES.filter((machine) => {
    const matchesStatus =
      statusFilter === 'All' || machine.status === statusFilter;
    const matchesQuery =
      normalizedQuery === '' ||
      machine.id.toLowerCase().includes(normalizedQuery) ||
      machine.name.toLowerCase().includes(normalizedQuery) ||
      machine.line.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  return (
    <Card
      title="Machine Overview"
      subtitle={`${DEMO_MACHINES.length} representative sample records from the ${OVERVIEW_KPIS.totalMachines}-machine demo fleet (DEMO DATA)`}
      padding="none"
      action={
        <div className="flex flex-wrap items-center gap-2">
          <DemoBadge />
          <Link
            to="/machines"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
          >
            <span>All Machines</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter machines by status"
        >
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F7F9FC] text-slate-600 hover:bg-slate-100 hover:text-[#172033]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-slate-500">
          Showing {filteredMachines.length} of {DEMO_MACHINES.length} sample
          records ({OVERVIEW_KPIS.totalMachines} total fleet in KPIs)
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="table-scroll-region"
      >
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption id={captionId} className="sr-only">
            Machine overview table displaying machine ID, machine name, status,
            temperature, vibration, and last updated timestamp using demo data.
          </caption>
          <thead>
            <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <th scope="col" className="px-5 py-3.5">
                Machine ID
              </th>
              <th scope="col" className="px-5 py-3.5">
                Machine Name
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5">
                Temperature
              </th>
              <th scope="col" className="px-5 py-3.5">
                Vibration
              </th>
              <th scope="col" className="px-5 py-3.5">
                Last Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredMachines.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-slate-500"
                >
                  No demo machines match the current search or status filter.
                </td>
              </tr>
            ) : (
              filteredMachines.map((machine) => (
                <tr
                  key={machine.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <th
                    scope="row"
                    className="px-5 py-3.5 font-mono text-xs font-semibold whitespace-nowrap text-[#2563EB]"
                  >
                    {machine.id}
                  </th>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#172033]">
                      {machine.name}
                    </div>
                    <div className="text-xs text-slate-500">{machine.line}</div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <StatusBadge status={machine.status} />
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        machine.temperatureC >= 75
                          ? 'text-rose-600'
                          : 'text-[#172033]'
                      }`}
                    >
                      <Thermometer
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      {machine.temperatureC.toFixed(1)} °C
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        machine.vibrationMmS >= 4.0
                          ? 'text-rose-600'
                          : 'text-[#172033]'
                      }`}
                    >
                      <Activity
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      {machine.vibrationMmS.toFixed(1)} mm/s
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs whitespace-nowrap text-slate-500">
                    {machine.lastUpdated}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
