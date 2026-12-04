import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';

const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage })),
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
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

export function App() {
  return (
    <BrowserRouter>
      <Routes>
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
          <Route path="energy-analytics" element={<EnergyAnalyticsPage />} />
          <Route
            path="production-intelligence"
            element={<ProductionIntelligencePage />}
          />
          <Route path="maintenance" element={<MaintenanceManagementPage />} />
          <Route path="roi-analytics" element={<RoiAnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
