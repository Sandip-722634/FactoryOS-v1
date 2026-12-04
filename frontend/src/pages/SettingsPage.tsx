import { useEffect, useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DemoBadge } from '../components/ui/DemoBadge';

export function SettingsPage() {
  const [plantName, setPlantName] = useState('Midwest Precision SME — Plant 01');
  const [tempThreshold, setTempThreshold] = useState('78');
  const [vibrationThreshold, setVibrationThreshold] = useState('4.0');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const plantId = useId();
  const tempId = useId();
  const vibId = useId();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = plantName.trim();
    const parsedTemp = Number(tempThreshold);
    const parsedVib = Number(vibrationThreshold);

    if (trimmedName.length < 2) {
      setSavedNotice(false);
      setErrorMsg('Facility Name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(parsedTemp) || parsedTemp < 40 || parsedTemp > 120) {
      setSavedNotice(false);
      setErrorMsg('Temperature threshold must be between 40 °C and 120 °C.');
      return;
    }
    if (!Number.isFinite(parsedVib) || parsedVib < 1 || parsedVib > 15) {
      setSavedNotice(false);
      setErrorMsg('Vibration threshold must be between 1.0 and 15.0 mm/s.');
      return;
    }

    setErrorMsg(null);
    setPlantName(trimmedName);
    setSavedNotice(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card
          title="Plant & Alert Threshold Settings"
          subtitle="Frontend preview configuration (no backend persistence)"
          action={<DemoBadge label="UI PREVIEW" />}
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor={plantId}
                className="block text-sm font-medium text-[#172033]"
              >
                Facility Name
              </label>
              <input
                id={plantId}
                type="text"
                required
                value={plantName}
                onChange={(e) => setPlantName(e.target.value)}
                aria-invalid={errorMsg?.includes('Facility Name') ? true : undefined}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={tempId}
                  className="block text-sm font-medium text-[#172033]"
                >
                  Temperature Warning Threshold (°C)
                </label>
                <input
                  id={tempId}
                  type="number"
                  min={40}
                  max={120}
                  required
                  value={tempThreshold}
                  onChange={(e) => setTempThreshold(e.target.value)}
                  aria-invalid={errorMsg?.includes('Temperature') ? true : undefined}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label
                  htmlFor={vibId}
                  className="block text-sm font-medium text-[#172033]"
                >
                  Vibration RMS Alert Threshold (mm/s)
                </label>
                <input
                  id={vibId}
                  type="number"
                  step={0.1}
                  min={1}
                  max={15}
                  required
                  value={vibrationThreshold}
                  onChange={(e) => setVibrationThreshold(e.target.value)}
                  aria-invalid={errorMsg?.includes('Vibration') ? true : undefined}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-[#F7F9FC] p-3.5">
              <input
                id="email-alerts-toggle"
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
              />
              <label
                htmlFor="email-alerts-toggle"
                className="text-sm text-[#172033]"
              >
                Enable simulated maintenance digest notifications
              </label>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Save Preview Settings
              </button>
              {savedNotice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Updated locally (demo mode, not persisted)
                </span>
              )}
            </div>
          </form>
        </Card>
      </div>

      <Card
        title="Platform Mode"
        subtitle="Architecture & telemetry disclaimer"
      >
        <div className="space-y-3 text-xs leading-relaxed text-slate-600">
          <p>
            <strong className="text-[#172033]">Frontend-Only Build:</strong>{' '}
            FactoryOS is currently running as an interactive frontend prototype
            with static illustrative <strong>DEMO DATA</strong>.
          </p>
          <p>
            No OPC-UA, MQTT, Modbus, or PLC hardware connectors are active in
            this version, and no real-time sensor streams are ingested.
          </p>
        </div>
      </Card>
    </div>
  );
}
