
import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';

import { DashboardLayout } from './components/layout/DashboardLayout';
import { useAuth } from './context/AuthContext';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({
    default: m.LoginPage,
  })),
);

const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((m) => ({
    default: m.OverviewPage,
  })),
);

const MachineMonitoringPage = lazy(() =>
  import('./pages/MachineMonitoringPage').then((m) => ({
    default: m.MachineMonitoringPage,
  })),
);

const PredictiveMaintenancePage = lazy(() =>
  import('./pages/PredictiveMaintenancePage').then((m) => ({
    default: m.PredictiveMaintenancePage,
  })),
);

const BearingIntelligencePage = lazy(() =>
  import('./pages/BearingIntelligencePage').then((m) => ({
    default: m.BearingIntelligencePage,
  })),
);

const CompressorIntelligencePage = lazy(() =>
  import('./pages/CompressorIntelligencePage').then((m) => ({
    default: m.CompressorIntelligencePage,
  })),
);

const EnergyAnalyticsPage = lazy(() =>
  import('./pages/EnergyAnalyticsPage').then((m) => ({
    default: m.EnergyAnalyticsPage,
  })),
);

const ProductionIntelligencePage = lazy(() =>
  import('./pages/ProductionIntelligencePage').then((m) => ({
    default: m.ProductionIntelligencePage,
  })),
);

const MaintenanceManagementPage = lazy(() =>
  import('./pages/MaintenanceManagementPage').then((m) => ({
    default: m.MaintenanceManagementPage,
  })),
);

const RoiAnalyticsPage = lazy(() =>
  import('./pages/RoiAnalyticsPage').then((m) => ({
    default: m.RoiAnalyticsPage,
  })),
);

const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({
    default: m.SettingsPage,
  })),
);

// Protect dashboard pages
function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        Checking session...
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

// Prevent logged-in users from opening login page
function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        Checking session...
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />;
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="min-h-screen grid place-items-center">
            Loading FactoryOS...
          </div>
        }
      >
        <Routes>
          {/* Public login route */}
          <Route path="/login" element={<GuestRoute />} />

          {/* Protected dashboard routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<OverviewPage />} />

              <Route path="machines" element={<MachineMonitoringPage />} />

              <Route
                path="predictive-maintenance"
                element={<PredictiveMaintenancePage />}
              />

              <Route
                path="bearing-intelligence"
                element={<BearingIntelligencePage />}
              />

              <Route
                path="compressor-intelligence"
                element={<CompressorIntelligencePage />}
              />

              <Route
                path="energy-analytics"
                element={<EnergyAnalyticsPage />}
              />

              <Route
                path="production-intelligence"
                element={<ProductionIntelligencePage />}
              />

              <Route
                path="maintenance"
                element={<MaintenanceManagementPage />}
              />

              <Route
                path="roi-analytics"
                element={<RoiAnalyticsPage />}
              />

              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Unknown URLs */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
