import { useState } from 'react';
import { Activity, Cpu, Gauge, Thermometer } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import type { DashboardOutletContext } from '../components/layout/DashboardLayout';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DEMO_MACHINES } from '../data/demoData';
import type { MachineRecord } from '../types/factory';

export function MachineMonitoringPage() {
  const { searchQuery } = useOutletContext<DashboardOutletContext>();
  const [selectedLine, setSelectedLine] = useState<string>('All');
  const [selectedMachine, setSelectedMachine] = useState<MachineRecord>(
    DEMO_MACHINES[0],
  );

  const lines = ['All', ...Array.from(new Set(DEMO_MACHINES.map((m) => m.line)))];
  const query = searchQuery.trim().toLowerCase();

  const activeMachines = DEMO_MACHINES.filter((m) => m.loadPct > 0);
  const avgActiveLoad = Math.round(
    activeMachines.reduce((sum, m) => sum + m.loadPct, 0) /
      Math.max(1, activeMachines.length),
  );
  const peakTempMachine = DEMO_MACHINES.reduce((max, m) =>
    m.temperatureC > max.temperatureC ? m : max,
  );
  const peakVibMachine = DEMO_MACHINES.reduce((max, m) =>
    m.vibrationMmS > max.vibrationMmS ? m : max,
  );

  const filtered = DEMO_MACHINES.filter((m) => {
    const matchesLine = selectedLine === 'All' || m.line === selectedLine;
    const matchesQuery =
      query === '' ||
      m.id.toLowerCase().includes(query) ||
      m.name.toLowerCase().includes(query) ||
      m.line.toLowerCase().includes(query);
    return matchesLine && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Monitored Sample Assets"
          value={DEMO_MACHINES.length}
          helperText="Sample of 24 total demo fleet"
          icon={Cpu}
          tone="blue"
        />
        <KpiCard
          label="Avg Active Load"
          value={`${avgActiveLoad}%`}
          helperText={`Across ${activeMachines.length} active sample units`}
          icon={Gauge}
          tone="emerald"
        />
        <KpiCard
          label="Peak Temperature"
          value={`${peakTempMachine.temperatureC.toFixed(1)} °C`}
          helperText={`${peakTempMachine.id} ${peakTempMachine.name}`}
          icon={Thermometer}
          tone="rose"
        />
        <KpiCard
          label="Peak Vibration"
          value={`${peakVibMachine.vibrationMmS.toFixed(1)} mm/s`}
          helperText={`${peakVibMachine.id} ${peakVibMachine.name}`}
          icon={Activity}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card
            title="Fleet Telemetry Directory"
            subtitle="Select a machine row to inspect illustrative sensor parameters"
            padding="none"
            action={<DemoBadge />}
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3">
              {lines.map((line) => (
                <button
                  key={line}
                  type="button"
                  aria-pressed={selectedLine === line}
                  onClick={() => setSelectedLine(line)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedLine === line
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F7F9FC] text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {line}
                </button>
              ))}
            </div>

            <div className="table-scroll-region" tabIndex={0} role="region" aria-label="Machine telemetry table">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F7F9FC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <th scope="col" className="px-4 py-3">Machine</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3">Temp</th>
                    <th scope="col" className="px-4 py-3">Vibration</th>
                    <th scope="col" className="px-4 py-3">Load</th>
                    <th scope="col" className="px-4 py-3">Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        No demo machines match the current line filter or search
                        query.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((machine) => {
                      const isSelected = selectedMachine.id === machine.id;
                      return (
                        <tr
                          key={machine.id}
                          className={`transition-colors ${
                            isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <th scope="row" className="px-4 py-3 font-normal">
                            <button
                              type="button"
                              onClick={() => setSelectedMachine(machine)}
                              className="text-left"
                            >
                              <span className="block font-mono text-xs font-semibold text-[#2563EB]">
                                {machine.id}
                              </span>
                              <span className="font-medium text-[#172033]">
                                {machine.name}
                              </span>
                            </button>
                          </th>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <StatusBadge status={machine.status} />
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {machine.temperatureC.toFixed(1)} °C
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {machine.vibrationMmS.toFixed(1)} mm/s
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {machine.loadPct}%
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap font-semibold text-[#172033]">
                            {machine.healthScore}/100
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card
          title="Asset Inspection"
          subtitle={`${selectedMachine.id} · ${selectedMachine.type}`}
          action={<DemoBadge label="SAMPLE" />}
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#172033]">
                  {selectedMachine.name}
                </h3>
                <p className="text-xs text-slate-500">{selectedMachine.line}</p>
              </div>
              <StatusBadge status={selectedMachine.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-100 bg-[#F7F9FC] p-3">
                <dt className="text-xs text-slate-500">Temperature</dt>
                <dd className="mt-1 text-lg font-bold text-[#172033]">
                  {selectedMachine.temperatureC.toFixed(1)} °C
                </dd>
              </div>
              <div className="rounded-lg border border-slate-100 bg-[#F7F9FC] p-3">
                <dt className="text-xs text-slate-500">Vibration RMS</dt>
                <dd className="mt-1 text-lg font-bold text-[#172033]">
                  {selectedMachine.vibrationMmS.toFixed(1)} mm/s
                </dd>
              </div>
              <div className="rounded-lg border border-slate-100 bg-[#F7F9FC] p-3">
                <dt className="text-xs text-slate-500">Spindle / Shaft RPM</dt>
                <dd className="mt-1 text-lg font-bold text-[#172033]">
                  {selectedMachine.rpm.toLocaleString()}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-100 bg-[#F7F9FC] p-3">
                <dt className="text-xs text-slate-500">Health Index</dt>
                <dd className="mt-1 text-lg font-bold text-[#2563EB]">
                  {selectedMachine.healthScore}%
                </dd>
              </div>
            </dl>

            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              Last sample snapshot: <strong>{selectedMachine.lastUpdated}</strong>.
              Values are static illustrative demo metrics.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
