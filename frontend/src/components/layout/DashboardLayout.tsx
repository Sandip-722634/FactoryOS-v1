
import { Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { RECENT_ALERTS } from '../../data/demoData';
import type { MachineAlert } from '../../types/factory';
import { useAuth } from '../../context/AuthContext';

import { DemoNoticeBanner } from '../ui/DemoBadge';
import { Header } from './Header';
import { getNavigationForRole } from './navigation';
import { Sidebar } from './Sidebar';

export interface DashboardOutletContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  alerts: MachineAlert[];
  onAcknowledgeAlert: (alertId: string) => void;
}

export function DashboardLayout() {
  const { user } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState<MachineAlert[]>(RECENT_ALERTS);

  const { pathname } = useLocation();

  const navigationItems = getNavigationForRole(user?.role);

  const currentNav =
    navigationItems.find((item) =>
      item.to === '/'
        ? pathname === '/'
        : pathname.startsWith(item.to),
    ) ?? navigationItems[0];

  const isSearchEnabled =
    pathname === '/' || pathname === '/machines';

  function handleAcknowledgeAlert(alertId: string) {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId
          ? { ...alert, acknowledged: true }
          : alert,
      ),
    );
  }

  useEffect(() => {
    if (currentNav) {
      document.title = `${currentNav.label} | FactoryOS`;
    }
  }, [currentNav]);

  // Prevent access to pages not permitted for this role.
  const allowedRoute = navigationItems.some(
    (item) =>
      item.to === '/'
        ? pathname === '/'
        : pathname === item.to ||
        pathname.startsWith(`${item.to}/`),
  );

  if (!allowedRoute) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#F7F9FC] text-[#172033]">
      <a
        href="#page-heading"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {currentNav && (
          <Header
            pageTitle={currentNav.label}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            isSearchEnabled={isSearchEnabled}
            alerts={alerts}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onMenuOpen={() => setSidebarOpen(true)}
          />
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">
            <DemoNoticeBanner />

            <Suspense
              fallback={
                <div
                  role="status"
                  className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500"
                >
                  Loading module...
                </div>
              }
            >
              <Outlet
                context={{
                  searchQuery,
                  setSearchQuery,
                  alerts,
                  onAcknowledgeAlert: handleAcknowledgeAlert,
                }}
              />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
