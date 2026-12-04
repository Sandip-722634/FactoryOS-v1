import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  helperText: string;
  icon: LucideIcon;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
  badgeText?: string;
}

const TONE_CLASSES: Record<
  NonNullable<KpiCardProps['tone']>,
  { iconWrap: string; badge: string }
> = {
  blue: {
    iconWrap: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-100',
    badge: 'bg-blue-50 text-[#2563EB]',
  },
  emerald: {
    iconWrap: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  amber: {
    iconWrap: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
    badge: 'bg-amber-50 text-amber-700',
  },
  rose: {
    iconWrap: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
    badge: 'bg-rose-50 text-rose-700',
  },
  slate: {
    iconWrap: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    badge: 'bg-slate-100 text-slate-700',
  },
};

export function KpiCard({
  label,
  value,
  helperText,
  icon: Icon,
  tone = 'blue',
  badgeText = 'DEMO DATA',
}: KpiCardProps) {
  const styles = TONE_CLASSES[tone];

  return (
    <article className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#172033]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="truncate text-xs text-slate-500">{helperText}</span>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${styles.badge}`}
        >
          {badgeText}
        </span>
      </div>
    </article>
  );
}
