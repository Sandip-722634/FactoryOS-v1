import { FlaskConical } from 'lucide-react';

interface DemoBadgeProps {
  label?: string;
}

export function DemoBadge({ label = 'DEMO DATA' }: DemoBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#2563EB] uppercase">
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function DemoNoticeBanner() {
  return (
    <div
      role="note"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-[#172033]"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#2563EB] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
          DEMO DATA
        </span>
        <p className="text-slate-700">
          Illustrative sample factory telemetry for frontend preview only. Not
          connected to live PLC hardware, sensors, or real-time streams.
        </p>
      </div>
      <span className="font-medium text-slate-500">
        Plant Preview · Sample Shift
      </span>
    </div>
  );
}
