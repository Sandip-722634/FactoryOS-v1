
import { useEffect, useId, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import type { MachineAlert } from '../../types/factory';
import { DemoBadge } from '../ui/DemoBadge';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isSearchEnabled: boolean;
  alerts: MachineAlert[];
  onAcknowledgeAlert: (alertId: string) => void;
  onMenuOpen: () => void;
}

type ActivePopover = {
  kind: 'notifications' | 'profile';
  path: string;
} | null;

export function Header({
  pageTitle,
  searchQuery,
  onSearchChange,
  isSearchEnabled,
  alerts,
  onAcknowledgeAlert,
  onMenuOpen,
}: HeaderProps) {
  const [activePopover, setActivePopover] = useState<ActivePopover>(null);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const notificationWrapRef = useRef<HTMLDivElement>(null);
  const profileWrapRef = useRef<HTMLDivElement>(null);

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const notificationsOpen =
    activePopover?.kind === 'notifications' &&
    activePopover.path === pathname;

  const profileOpen =
    activePopover?.kind === 'profile' &&
    activePopover.path === pathname;

  const desktopSearchId = useId();
  const mobileSearchId = useId();

  const unreadCount = alerts.filter((a) => !a.acknowledged).length;

  const username = user?.username ?? 'User';
  const userRole = user?.role ?? 'Unknown Role';
  const userEmail = user?.email ?? 'No email available';
  const userInitials = username.slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!notificationsOpen && !profileOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActivePopover(null);
      }
    }

    function handlePointerDown(e: MouseEvent) {
      const target = e.target as Node;

      const inNotif =
        notificationWrapRef.current?.contains(target) ?? false;

      const inProfile =
        profileWrapRef.current?.contains(target) ?? false;

      if (!inNotif && !inProfile) {
        setActivePopover(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [notificationsOpen, profileOpen]);

  function togglePopover(kind: 'notifications' | 'profile') {
    setProfileNotice(null);

    setActivePopover((prev) =>
      prev?.kind === kind && prev.path === pathname
        ? null
        : { kind, path: pathname },
    );
  }

  function handleLogout() {
    setActivePopover(null);
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#172033] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <h1
              id="page-heading"
              tabIndex={-1}
              className="truncate text-lg font-semibold tracking-tight text-[#172033] sm:text-xl"
            >
              {pageTitle}
            </h1>

            <span className="hidden sm:inline-flex">
              <DemoBadge />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Machine Search */}
          {isSearchEnabled && (
            <div className="relative hidden md:block">
              <label htmlFor={desktopSearchId} className="sr-only">
                Search machines by ID, name, or production line
              </label>

              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />

              <input
                id={desktopSearchId}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search ID, name, or line..."
                className="h-9 w-56 rounded-lg border border-slate-200 bg-[#F7F9FC] pr-3 pl-9 text-sm text-[#172033] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white lg:w-64"
              />
            </div>
          )}

          {/* Notifications */}
          <div ref={notificationWrapRef} className="relative">
            <button
              type="button"
              onClick={() => togglePopover('notifications')}
              aria-expanded={notificationsOpen}
              aria-label={`Notifications (${unreadCount} unread demo alerts)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#172033]"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="region"
                aria-label="Demo alert notifications"
                className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg sm:w-96"
              >
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold text-[#172033]">
                    Demo Alert Feed
                  </span>

                  <span className="text-[11px] font-medium text-[#2563EB]">
                    {unreadCount} unacknowledged
                  </span>
                </div>

                <ul className="max-h-72 space-y-2 overflow-y-auto">
                  {alerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="rounded-lg border border-slate-100 bg-[#F7F9FC] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold text-[#172033]">
                        <span>
                          {alert.machineId} · {alert.severity}
                        </span>

                        <span className="text-[10px] font-medium text-slate-500">
                          {alert.timestamp}
                        </span>
                      </div>

                      <p className="mt-0.5 text-slate-600">
                        {alert.title}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500">
                          {alert.metric}
                        </span>

                        {alert.acknowledged ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Acknowledged
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeAlert(alert.id)}
                            className="rounded-md bg-[#2563EB] px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-blue-700"
                          >
                            Acknowledge
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  Local UI preview only — acknowledgments are not saved to a
                  backend.
                </p>
              </div>
            )}
          </div>

          {/* Authenticated User Profile */}
          <div ref={profileWrapRef} className="relative">
            <button
              type="button"
              onClick={() => togglePopover('profile')}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              aria-label="User profile menu"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1 pr-2.5 pl-1.5 transition-colors hover:bg-slate-50"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#172033] text-xs font-semibold text-white">
                {userInitials}
              </div>

              <div className="hidden text-left leading-tight sm:block">
                <p className="max-w-32 truncate text-xs font-semibold text-[#172033]">
                  {username}
                </p>

                <p className="text-[11px] text-slate-500">
                  {userRole}
                </p>
              </div>

              <ChevronDown
                className="hidden h-3.5 w-3.5 text-slate-400 sm:block"
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div
                role="region"
                aria-label="Profile options"
                className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
              >
                <div className="border-b border-slate-100 px-2.5 py-3">
                  <p className="text-sm font-semibold text-[#172033]">
                    {username}
                  </p>

                  <p className="mt-1 break-all text-[11px] text-slate-500">
                    {userEmail}
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                    {userRole}
                  </span>
                </div>

                <div className="mt-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setProfileNotice(
                        `Signed in as ${username} (${userRole})`,
                      )
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#172033]"
                  >
                    <User
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>Account</span>
                  </button>

                  <Link
                    to="/settings"
                    onClick={() => setActivePopover(null)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#172033]"
                  >
                    <Settings
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>Preferences</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Sign Out</span>
                  </button>
                </div>

                {profileNotice && (
                  <p
                    role="status"
                    className="mt-1.5 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 text-[11px] text-[#172033]"
                  >
                    {profileNotice}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Machine Search */}
      {isSearchEnabled && (
        <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
          <div className="relative">
            <label htmlFor={mobileSearchId} className="sr-only">
              Search machines by ID, name, or production line
            </label>

            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />

            <input
              id={mobileSearchId}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search machine ID, name, or line..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-[#F7F9FC] pr-3 pl-9 text-sm text-[#172033] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white"
            />
          </div>
        </div>
      )}
    </header>
  );
}
