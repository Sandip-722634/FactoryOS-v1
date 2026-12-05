
import { NavLink } from 'react-router-dom';
import { Gauge, X } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { getNavigationForRole } from './navigation';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();

  const navigationItems = getNavigationForRole(user?.role);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#172033]/35 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
          }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-lg py-1"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
              <Gauge className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-[#172033]">
                  FactoryOS
                </span>

                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                  DEMO
                </span>
              </div>

              <p className="text-[11px] font-medium text-slate-500">
                Industrial IIoT Platform
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#172033] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Primary"
          className="flex-1 overflow-y-auto px-3 py-4"
        >
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Operations Suite
          </p>

          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                        ? 'border-l-[3px] border-[#2563EB] bg-blue-50/90 pl-[9px] text-[#2563EB]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#172033]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4.5 w-4.5 shrink-0 ${isActive
                              ? 'text-[#2563EB]'
                              : 'text-slate-400 group-hover:text-slate-600'
                            }`}
                          aria-hidden="true"
                        />

                        <span className="truncate">
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3">
            <p className="text-xs font-semibold text-[#172033]">
              Midwest Precision SME
            </p>

            <p className="mt-0.5 text-[11px] text-slate-500">
              Preview Environment · Sample Data
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
