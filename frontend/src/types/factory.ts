export type MachineStatus = 'Running' | 'Under Maintenance' | 'Warning' | 'Idle';

export type AlertSeverity = 'Critical' | 'Warning' | 'Info';

export interface MachineRecord {
  id: string;
  name: string;
  line: string;
  type: string;
  status: MachineStatus;
  temperatureC: number;
  vibrationMmS: number;
  rpm: number;
  loadPct: number;
  healthScore: number;
  lastUpdated: string;
}

export interface MachineAlert {
  id: string;
  machineId: string;
  machineName: string;
  severity: AlertSeverity;
  title: string;
  metric: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface StatusDistributionItem {
  status: string;
  count: number;
  color: string;
}

export interface WeeklyDowntimePoint {
  day: string;
  plannedHours: number;
  unplannedHours: number;
}

export interface PredictiveForecast {
  id: string;
  machineId: string;
  machineName: string;
  component: string;
  failureRiskPct: number;
  rulDays: number;
  confidencePct: number;
  recommendedAction: string;
}

export interface BearingDiagnostic {
  id: string;
  machineId: string;
  bearingPosition: string;
  healthIndex: number;
  bpfoMmS: number;
  bpfiMmS: number;
  tempC: number;
  stage: 'Normal' | 'Stage 1 (Early)' | 'Stage 2 (Moderate)';
}

export interface BearingTrendPoint {
  week: string;
  baseline: number;
  spindleFront: number;
  gearboxDrive: number;
}

export interface EnergyPoint {
  day: string;
  consumptionKwh: number;
  baselineKwh: number;
}

export interface ProductionPoint {
  shift: string;
  unitsProduced: number;
  targetUnits: number;
  availabilityPct: number;
  performancePct: number;
  qualityPct: number;
}

export interface MaintenanceWorkOrder {
  id: string;
  machineId: string;
  machineName: string;
  task: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'In Progress' | 'Scheduled' | 'Open' | 'Completed';
  assignee: string;
  dueDate: string;
}

export interface RoiMonthlyPoint {
  month: string;
  avoidedDowntimeCost: number;
  maintenanceCost: number;
}
