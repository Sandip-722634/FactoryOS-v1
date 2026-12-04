import { AlertTriangle, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MachineAlert } from '../../types/factory';
import { Card } from '../ui/Card';
import { DemoBadge } from '../ui/DemoBadge';
import { StatusBadge } from '../ui/StatusBadge';

interface RecentAlertsListProps {
  alerts: MachineAlert[];
  onAcknowledgeAlert: (alertId: string) => void;
}

export function RecentAlertsList({
  alerts,
  onAcknowledgeAlert,
}: RecentAlertsListProps) {
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <Card
      title="Recent Machine Alerts"
      subtitle={`Illustrative threshold and anomaly triggers (${alerts.length} sample alerts · ${unacknowledgedCount} unacknowledged)`}
      action={
        <div className="flex items-center gap-2">
          <DemoBadge />
          <Link
            to="/predictive-maintenance"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
          >
            <span>AI Diagnostics</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
    >
      <ul className="divide-y divide-slate-100">
        {alerts.map((alert) => (
          <li
            key={alert.id}
            className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  alert.severity === 'Critical'
                    ? 'bg-rose-50 text-rose-600'
                    : alert.severity === 'Warning'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-blue-50 text-[#2563EB]'
                }`}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#172033]">
                    {alert.machineId}
                  </span>
                  <span className="text-sm font-semibold text-[#172033]">
                    {alert.machineName}
                  </span>
                  <StatusBadge status={alert.severity} />
                </div>
                <p className="mt-0.5 text-sm text-slate-600">{alert.title}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {alert.metric}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 pl-11 sm:flex-col sm:items-end sm:pl-0">
              <span className="text-xs text-slate-500">{alert.timestamp}</span>
              {alert.acknowledged ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Acknowledged
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onAcknowledgeAlert(alert.id)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-blue-50"
                >
                  Acknowledge
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
