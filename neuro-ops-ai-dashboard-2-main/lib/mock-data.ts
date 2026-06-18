import { Machine, Alert, Insight, TelemetryPoint, Severity, IncidentChain } from './types';
import { addSvgPositions, groupAlertsByIncident, buildMachineTopology } from './factory-topology';

const MACHINE_NAMES = [
  'Pump-Alpha',
  'Compressor-Beta',
  'Motor-Gamma',
  'Turbine-Delta',
  'Fan-Epsilon',
  'Blower-Zeta',
  'Conveyor-Eta',
  'Cutter-Theta',
];

const LOCATIONS = [
  'Plant 1 - Floor A',
  'Plant 1 - Floor B',
  'Plant 2 - Section 1',
  'Plant 2 - Section 2',
  'Warehouse - Zone 1',
  'Warehouse - Zone 2',
  'Lab - Testing',
  'Lab - Calibration',
];

const ALERT_MESSAGES = [
  'Vibration levels increased by 23%',
  'Temperature trending upward',
  'Pressure spike detected',
  'RPM instability observed',
  'Cooling system warning',
  'Maintenance due in 48 hours',
  'Performance degradation detected',
  'Anomalous behavior in sub-system',
];

export function generateInitialMachines(): Machine[] {
  const machines = MACHINE_NAMES.map((name, index) => {
    const severityValue = Math.random() > 0.7 ? 'critical' : Math.random() > 0.5 ? 'warning' : 'healthy';
    return {
      id: `machine-${index}`,
      name,
      location: LOCATIONS[index],
      severity: severityValue as Severity,
      healthScore: Math.floor(Math.random() * 40) + 60,
      temperature: Math.floor(Math.random() * 30) + 65,
      pressure: Math.floor(Math.random() * 20) + 80,
      rpm: Math.floor(Math.random() * 2000) + 1000,
      vibration: Math.random() * 10,
      lastUpdate: new Date(),
      uptime: Math.floor(Math.random() * 8700) + 100,
    };
  });

  return addSvgPositions(machines);
}

export function generateRandomMachineUpdate(machine: Machine): Machine {
  const severityRand = Math.random();
  let newSeverity: Severity = machine.severity;
  
  if (severityRand > 0.95) {
    newSeverity = 'critical';
  } else if (severityRand > 0.85) {
    newSeverity = 'warning';
  } else if (severityRand > 0.80) {
    newSeverity = 'maintenance';
  } else {
    newSeverity = 'healthy';
  }

  return {
    ...machine,
    severity: newSeverity,
    healthScore: Math.max(10, Math.min(100, machine.healthScore + (Math.random() - 0.5) * 8)),
    temperature: Math.max(50, Math.min(120, machine.temperature + (Math.random() - 0.5) * 4)),
    pressure: Math.max(60, Math.min(120, machine.pressure + (Math.random() - 0.5) * 3)),
    rpm: Math.max(500, Math.min(3500, machine.rpm + (Math.random() - 0.5) * 150)),
    vibration: Math.max(0, Math.min(15, machine.vibration + (Math.random() - 0.5) * 1.5)),
    lastUpdate: new Date(),
    uptime: machine.uptime + 2,
  };
}

export function generateAlertsForMachines(machines: Machine[]): Alert[] {
  const alerts: Alert[] = [];
  let alertId = 0;

  machines.forEach((machine) => {
    if (machine.severity === 'critical' && Math.random() > 0.3) {
      alerts.push({
        id: `alert-${alertId++}`,
        machineId: machine.id,
        severity: 'critical',
        message: ALERT_MESSAGES[Math.floor(Math.random() * ALERT_MESSAGES.length)],
        timestamp: new Date(Date.now() - Math.random() * 600000),
        resolved: false,
        category: (['temperature', 'vibration', 'pressure', 'rpm', 'health'] as const)[
          Math.floor(Math.random() * 5)
        ],
      });
    }

    if (machine.severity === 'warning' && Math.random() > 0.5) {
      alerts.push({
        id: `alert-${alertId++}`,
        machineId: machine.id,
        severity: 'warning',
        message: ALERT_MESSAGES[Math.floor(Math.random() * ALERT_MESSAGES.length)],
        timestamp: new Date(Date.now() - Math.random() * 3600000),
        resolved: Math.random() > 0.5,
        category: (['temperature', 'vibration', 'pressure', 'rpm', 'health'] as const)[
          Math.floor(Math.random() * 5)
        ],
      });
    }
  });

  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function generateInsights(machines: Machine[], alerts: Alert[]): Insight[] {
  const insights: Insight[] = [];
  let insightId = 0;

  const criticalMachines = machines.filter((m) => m.severity === 'critical');
  
  criticalMachines.forEach((machine) => {
    const machineAlerts = alerts.filter((a) => a.machineId === machine.id).slice(0, 2);
    
    machineAlerts.forEach((alert) => {
      insights.push({
        id: `insight-${insightId++}`,
        machineId: machine.id,
        title: `${machine.name} Alert Analysis`,
        description: `${alert.message}. AI analysis indicates potential root cause in bearing lubrication system.`,
        recommendedAction: 'Schedule preventive maintenance within 24 hours',
        timestamp: alert.timestamp,
        confidence: Math.floor(Math.random() * 20) + 75,
      });
    });
  });

  const warningMachines = machines.filter((m) => m.severity === 'warning');
  
  if (warningMachines.length > 0) {
    const machine = warningMachines[0];
    insights.push({
      id: `insight-${insightId++}`,
      machineId: machine.id,
      title: `Predictive Trend Detected`,
      description: `${machine.name} showing upward trend in temperature. Current: ${Math.round(machine.temperature)}°C. Projection: ${Math.round(machine.temperature + 15)}°C in 4 hours.`,
      recommendedAction: 'Reduce load or increase cooling capacity',
      timestamp: new Date(),
      confidence: 82,
    });
  }

  return insights.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function generateTelemetryHistory(machines: Machine[], dataPoints = 24): TelemetryPoint[] {
  const history: TelemetryPoint[] = [];
  const now = Date.now();
  const interval = 3600000; // 1 hour

  for (let i = dataPoints - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * interval);
    const point: TelemetryPoint = {
      timestamp: timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    machines.forEach((machine) => {
      const variance = Math.sin(i * 0.3) * 5 + (Math.random() - 0.5) * 10;
      point[machine.id] = Math.max(50, Math.min(120, machine.temperature + variance));
    });

    history.push(point);
  }

  return history;
}

export function generateIncidentChains(alerts: Alert[]): IncidentChain[] {
  const topology = buildMachineTopology();
  return groupAlertsByIncident(alerts, topology);
}
