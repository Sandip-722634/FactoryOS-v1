import type { AlertSeverity, MachineStatus } from '../../types/factory';

interface StatusBadgeProps {
  status: MachineStatus | AlertSeverity | string;
}

const BADGE_STYLES: Record<string, { bg: string; dot: string }> = {
  Running: {
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  'Under Maintenance': {
    bg: 'bg-amber-50 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  Warning: {
    bg: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
  Critical: {
    bg: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-600',
  },
  Idle: {
    bg: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
  },
  Info: {
    bg: 'bg-blue-50 text-[#2563EB] ring-blue-200',
    dot: 'bg-[#2563EB]',
  },
  High: {
    bg: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
  Medium: {
    bg: 'bg-amber-50 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  Low: {
    bg: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
  },
  Open: {
    bg: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
  'In Progress': {
    bg: 'bg-blue-50 text-[#2563EB] ring-blue-200',
    dot: 'bg-[#2563EB]',
  },
  Scheduled: {
    bg: 'bg-amber-50 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  Completed: {
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  Normal: {
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  'Stage 1 (Early)': {
    bg: 'bg-amber-50 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  'Stage 2 (Moderate)': {
    bg: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = BADGE_STYLES[status] ?? {
    bg: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.bg}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
}
