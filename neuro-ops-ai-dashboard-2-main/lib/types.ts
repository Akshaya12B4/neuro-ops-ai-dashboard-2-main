export type Severity = 'healthy' | 'warning' | 'critical' | 'maintenance';

export interface Machine {
  id: string;
  name: string;
  location: string;
  severity: Severity;
  healthScore: number;
  temperature: number;
  pressure: number;
  rpm: number;
  vibration: number;
  lastUpdate: Date;
  uptime: number;
  svgX?: number;
  svgY?: number;
  dependencies?: string[];
}

export interface Alert {
  id: string;
  machineId: string;
  severity: Severity;
  message: string;
  timestamp: Date;
  resolved: boolean;
  category: 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health';
  rootCauseId?: string;
  parentAlertId?: string;
  affectedMachineIds?: string[];
}

export interface Insight {
  id: string;
  machineId: string;
  title: string;
  description: string;
  recommendedAction: string;
  timestamp: Date;
  confidence: number;
}

export interface TelemetryPoint {
  timestamp: string;
  [key: string]: string | number;
}

export interface IncidentChain {
  rootAlertId: string;
  parentAlertId?: string;
  childAlertIds: string[];
  affectedMachineIds: string[];
  severity: Severity;
  startTime: Date;
  estimatedResolutionTime?: Date;
}

export interface MachineTopology {
  machineId: string;
  dependsOn: string[];
  affects: string[];
}

export interface TimelineEvent {
  timestamp: Date;
  type: 'alert' | 'resolved' | 'critical' | 'maintenance';
  machineId: string;
  description: string;
  severity: Severity;
}

export interface CriticalContext {
  criticalMachineId?: string;
  relatedMachineIds: string[];
  cascadingAlerts: Alert[];
  estimatedImpact: string;
}

export interface OperationalIncident {
  id: string;
  rootCauseAlertId: string;
  title: string;
  description: string;
  rootCauseMachineId: string;
  affectedMachineIds: string[];
  severity: Severity;
  startTime: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  cascadingAlerts: Alert[];
  recommendedActions: string[];
  confidenceScore: number;
  estimatedImpact: string;
  machineLifecycleState: MachineLifecycleState;
}

export type MachineLifecycleState = 'healthy' | 'degrading' | 'warning' | 'critical' | 'maintenance' | 'recovered';

export interface AlertFatigueMetrics {
  incomingAlerts: number;
  operationalIncidents: number;
  noiseReduction: number; // percentage
  averageIncidentsPerAlert: number;
  topRootCauses: Array<{ machineId: string; machineName: string; count: number }>;
}

export type UIMode = 'operator' | 'engineer' | 'executive';

export interface DashboardState {
  machines: Machine[];
  alerts: Alert[];
  insights: Insight[];
  telemetryHistory: TelemetryPoint[];
  incidentChains?: IncidentChain[];
  criticalContext?: CriticalContext;
  operationalIncidents?: OperationalIncident[];
  alertFatigueMetrics?: AlertFatigueMetrics;
  uiMode?: UIMode;
}
