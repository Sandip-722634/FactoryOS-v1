
import { useEffect, useState } from 'react';

import {
  Activity,
  AlertOctagon,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Disc3,
  Gauge,
  Server,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';

import { useOutletContext } from 'react-router-dom';

import type {
  DashboardOutletContext,
} from '../components/layout/DashboardLayout';

import { MachineOverviewTable } from '../components/overview/MachineOverviewTable';
import { MachineStatusChart } from '../components/overview/MachineStatusChart';
import { RecentAlertsList } from '../components/overview/RecentAlertsList';
import { WeeklyDowntimeChart } from '../components/overview/WeeklyDowntimeChart';

import { KpiCard } from '../components/ui/KpiCard';

import { OVERVIEW_KPIS } from '../data/demoData';

const API_BASE_URL = 'http://127.0.0.1:8000';

interface ModelInfo {
  available: boolean;
  status: string;
  validation?: string;
  data_type?: string;
}

interface ModelsResponse {
  bearing_model: ModelInfo;
  compressor_analysis: ModelInfo;
}

interface HealthResponse {
  status: string;
  application: string;
  api: string;
}

type BackendStatus = 'checking' | 'connected' | 'disconnected';

export function OverviewPage() {
  const { searchQuery, alerts, onAcknowledgeAlert } =
    useOutletContext<DashboardOutletContext>();

  const [backendStatus, setBackendStatus] =
    useState<BackendStatus>('checking');

  const [models, setModels] = useState<ModelsResponse | null>(null);

  const [backendError, setBackendError] = useState('');

  const unacknowledgedCount = alerts.filter(
    (a) => !a.acknowledged,
  ).length;

  useEffect(() => {
    let active = true;

    async function loadBackendStatus() {
      try {
        const [healthResponse, modelsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/health`),
          fetch(`${API_BASE_URL}/api/models`),
        ]);

        if (!healthResponse.ok || !modelsResponse.ok) {
          throw new Error('Backend health check failed.');
        }

        const health: HealthResponse = await healthResponse.json();
        const modelData: ModelsResponse = await modelsResponse.json();

        if (
          health.status !== 'healthy' ||
          !modelData.bearing_model ||
          !modelData.compressor_analysis
        ) {
          throw new Error('Backend returned an unexpected response.');
        }

        if (active) {
          setBackendStatus('connected');
          setModels(modelData);
          setBackendError('');
        }
      } catch (error) {
        if (active) {
          setBackendStatus('disconnected');
          setModels(null);
          setBackendError(
            error instanceof Error
              ? error.message
              : 'Unable to connect to FactoryOS backend.',
          );
        }
      }
    }

    void loadBackendStatus();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">

      {/* BACKEND AND MODEL STATUS */}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              FactoryOS Intelligence Status
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Backend connectivity and analytics availability
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${backendStatus === 'connected'
              ? 'bg-emerald-50 text-emerald-700'
              : backendStatus === 'disconnected'
                ? 'bg-red-50 text-red-700'
                : 'bg-amber-50 text-amber-700'
              }`}
          >
            {backendStatus === 'connected'
              ? 'BACKEND CONNECTED'
              : backendStatus === 'disconnected'
                ? 'BACKEND DISCONNECTED'
                : 'CHECKING BACKEND'}
          </span>
        </div>

        {backendError && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {backendError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* BACKEND STATUS */}

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <Server className="text-blue-600" size={23} />

              {backendStatus === 'connected' ? (
                <CheckCircle2 className="text-emerald-600" size={19} />
              ) : backendStatus === 'disconnected' ? (
                <XCircle className="text-red-600" size={19} />
              ) : (
                <Activity className="text-amber-600" size={19} />
              )}
            </div>

            <p className="mt-3 font-semibold text-slate-900">
              FastAPI Backend
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {backendStatus === 'connected'
                ? 'API responding successfully'
                : backendStatus === 'disconnected'
                  ? 'Connection unavailable'
                  : 'Checking API connection...'}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              127.0.0.1:8000
            </p>
          </div>

          {/* BEARING MODEL */}

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <Disc3 className="text-blue-600" size={23} />

              {models?.bearing_model.available ? (
                <CheckCircle2 className="text-emerald-600" size={19} />
              ) : (
                <ShieldAlert className="text-amber-600" size={19} />
              )}
            </div>

            <p className="mt-3 font-semibold text-slate-900">
              Bearing Intelligence
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {models
                ? models.bearing_model.available
                  ? 'CWRU model artifact available'
                  : 'Model artifact unavailable'
                : 'Model status unavailable'}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {models?.bearing_model.status ?? 'Random Forest'}
            </p>
          </div>

          {/* COMPRESSOR ANALYSIS */}

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <Gauge className="text-blue-600" size={23} />

              {models?.compressor_analysis.available ? (
                <CheckCircle2 className="text-emerald-600" size={19} />
              ) : (
                <ShieldAlert className="text-amber-600" size={19} />
              )}
            </div>

            <p className="mt-3 font-semibold text-slate-900">
              Compressor Intelligence
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {models
                ? models.compressor_analysis.available
                  ? 'Historical analysis available'
                  : 'Analysis files unavailable'
                : 'Analysis status unavailable'}
            </p>

            <p className="mt-2 text-xs font-medium text-amber-700">
              {models?.compressor_analysis.data_type ??
                'Experimental rule-based analysis'}
            </p>
          </div>

        </div>

        {/* MODEL VALIDATION INFORMATION */}

        {models && (
          <div className="mt-4 rounded-lg bg-slate-50 p-3">
            <div className="flex items-start gap-2">
              <BrainCircuit
                size={18}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Model validation information
                </p>

                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Bearing: {models.bearing_model.validation ??
                    'Validation information unavailable.'}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Compressor: {models.compressor_analysis.validation ??
                    'Validation information unavailable.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* DEMO FLEET KPIs */}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">
            Plant Operations Overview
          </h2>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            ILLUSTRATIVE DEMO DATA
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <KpiCard
            label="Total Machines"
            value={OVERVIEW_KPIS.totalMachines}
            helperText="Fleet total across 3 sample lines"
            icon={Cpu}
            tone="blue"
          />

          <KpiCard
            label="Running Machines"
            value={OVERVIEW_KPIS.runningMachines}
            helperText="75.0% illustrative fleet utilization"
            icon={Activity}
            tone="emerald"
          />

          <KpiCard
            label="Under Maintenance"
            value={OVERVIEW_KPIS.underMaintenance}
            helperText="Illustrative preventive service"
            icon={Wrench}
            tone="amber"
          />

          <KpiCard
            label="Active Alerts"
            value={OVERVIEW_KPIS.activeAlerts}
            helperText={`${unacknowledgedCount} unacknowledged · Demo alerts`}
            icon={AlertOctagon}
            tone="rose"
          />

        </div>
      </div>

      {/* DEMO CHARTS */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MachineStatusChart />
        <WeeklyDowntimeChart />
      </div>

      {/* DEMO ALERTS */}

      <RecentAlertsList
        alerts={alerts}
        onAcknowledgeAlert={onAcknowledgeAlert}
      />

      {/* DEMO MACHINE TABLE */}

      <MachineOverviewTable searchQuery={searchQuery} />

    </div>
  );
}
