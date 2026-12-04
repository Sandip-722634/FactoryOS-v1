import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padding?: 'normal' | 'none';
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  padding = 'normal',
}: CardProps) {
  return (
    <section
      className={`rounded-xl border border-slate-200/90 bg-white shadow-xs ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title && (
              <h2 className="text-base font-semibold text-[#172033]">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={padding === 'normal' ? 'p-5' : ''}>{children}</div>
    </section>
  );
}
