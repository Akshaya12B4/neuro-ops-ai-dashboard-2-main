import { Machine, MachineTopology, IncidentChain, Alert } from './types';

// Define machine dependencies (what each machine affects/depends on)
const MACHINE_RELATIONSHIPS: Record<string, { dependsOn: string[]; affects: string[] }> = {
  'machine-0': { dependsOn: [], affects: ['machine-1', 'machine-3'] }, // Pump-Alpha -> Compressor, Turbine
  'machine-1': { dependsOn: ['machine-0'], affects: ['machine-3', 'machine-4'] }, // Compressor-Beta
  'machine-2': { dependsOn: [], affects: ['machine-5', 'machine-6'] }, // Motor-Gamma
  'machine-3': { dependsOn: ['machine-0', 'machine-1'], affects: ['machine-7'] }, // Turbine-Delta
  'machine-4': { dependsOn: ['machine-1'], affects: [] }, // Fan-Epsilon
  'machine-5': { dependsOn: ['machine-2'], affects: ['machine-6'] }, // Blower-Zeta
  'machine-6': { dependsOn: ['machine-2', 'machine-5'], affects: [] }, // Conveyor-Eta
  'machine-7': { dependsOn: ['machine-3'], affects: [] }, // Cutter-Theta
};

// SVG layout positions for machines (factory floor visualization)
const MACHINE_POSITIONS: Record<string, { x: number; y: number }> = {
  'machine-0': { x: 100, y: 150 }, // Pump-Alpha (top-left)
  'machine-1': { x: 250, y: 100 }, // Compressor-Beta
  'machine-2': { x: 100, y: 350 }, // Motor-Gamma (bottom-left)
  'machine-3': { x: 400, y: 150 }, // Turbine-Delta (top-center)
  'machine-4': { x: 400, y: 300 }, // Fan-Epsilon
  'machine-5': { x: 250, y: 350 }, // Blower-Zeta
  'machine-6': { x: 400, y: 350 }, // Conveyor-Eta (bottom-center)
  'machine-7': { x: 550, y: 150 }, // Cutter-Theta (top-right)
};

export function buildMachineTopology(): MachineTopology[] {
  return Object.entries(MACHINE_RELATIONSHIPS).map(([machineId, relationships]) => ({
    machineId,
    dependsOn: relationships.dependsOn,
    affects: relationships.affects,
  }));
}

export function findRelatedMachines(
  machineId: string,
  topology: MachineTopology[]
): { downstream: string[]; upstream: string[] } {
  const topologyMap = new Map(topology.map((t) => [t.machineId, t]));
  const current = topologyMap.get(machineId);

  if (!current) {
    return { downstream: [], upstream: [] };
  }

  const downstream = new Set<string>();
  const upstream = new Set<string>(current.dependsOn);

  // Find all machines affected downstream
  const queue = [...current.affects];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const next = queue.shift();
    if (!next || visited.has(next)) continue;
    visited.add(next);
    downstream.add(next);

    const nextMachine = topologyMap.get(next);
    if (nextMachine) {
      queue.push(...nextMachine.affects);
    }
  }

  return {
    downstream: Array.from(downstream),
    upstream: Array.from(upstream),
  };
}

export function addSvgPositions(machines: Machine[]): Machine[] {
  return machines.map((machine) => {
    const position = MACHINE_POSITIONS[machine.id] || { x: 200, y: 200 };
    const topology = MACHINE_RELATIONSHIPS[machine.id];

    return {
      ...machine,
      svgX: position.x,
      svgY: position.y,
      dependencies: topology ? topology.dependsOn : [],
    };
  });
}

export function buildIncidentChain(
  rootAlert: Alert,
  allAlerts: Alert[],
  machines: Machine[],
  topology: MachineTopology[]
): IncidentChain {
  const relatedMachines = findRelatedMachines(rootAlert.machineId, topology);
  const affectedMachineIds = [
    rootAlert.machineId,
    ...relatedMachines.downstream,
    ...relatedMachines.upstream,
  ];

  // Find cascading alerts
  const cascadingAlerts = allAlerts.filter(
    (alert) =>
      affectedMachineIds.includes(alert.machineId) &&
      alert.id !== rootAlert.id &&
      alert.timestamp.getTime() >= rootAlert.timestamp.getTime() - 300000 && // within 5 min
      alert.timestamp.getTime() <= rootAlert.timestamp.getTime() + 600000 // within 10 min after
  );

  const childAlertIds = cascadingAlerts.map((a) => a.id);

  // Estimate resolution time based on severity
  const baseTime = rootAlert.severity === 'critical' ? 4 : 2; // hours
  const estimatedResolutionTime = new Date(rootAlert.timestamp.getTime() + baseTime * 3600000);

  return {
    rootAlertId: rootAlert.id,
    childAlertIds,
    affectedMachineIds,
    severity: rootAlert.severity,
    startTime: rootAlert.timestamp,
    estimatedResolutionTime,
  };
}

export function groupAlertsByIncident(
  alerts: Alert[],
  topology: MachineTopology[]
): IncidentChain[] {
  const incidents: IncidentChain[] = [];
  const processed = new Set<string>();

  // Sort by severity (critical first) then timestamp
  const sortedAlerts = [...alerts].sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, maintenance: 2, healthy: 3 };
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
    if (severityDiff !== 0) return severityDiff;
    return b.timestamp.getTime() - a.timestamp.getTime();
  });

  for (const alert of sortedAlerts) {
    if (processed.has(alert.id)) continue;

    // Build incident chain starting from this alert
    const incident = buildIncidentChainDetailed(alert, sortedAlerts, topology);
    incidents.push(incident);

    // Mark all alerts in this chain as processed
    incident.childAlertIds.forEach((id) => processed.add(id));
    processed.add(alert.id);
  }

  return incidents;
}

function buildIncidentChainDetailed(
  rootAlert: Alert,
  allAlerts: Alert[],
  topology: MachineTopology[]
): IncidentChain {
  const relatedMachines = findRelatedMachines(rootAlert.machineId, topology);
  const affectedMachineIds = [
    rootAlert.machineId,
    ...relatedMachines.downstream,
    ...relatedMachines.upstream,
  ];

  // Find related alerts that happened around the same time
  const cascadingAlerts = allAlerts.filter(
    (alert) =>
      affectedMachineIds.includes(alert.machineId) &&
      alert.id !== rootAlert.id &&
      alert.timestamp.getTime() >= rootAlert.timestamp.getTime() - 300000 &&
      alert.timestamp.getTime() <= rootAlert.timestamp.getTime() + 600000
  );

  const childAlertIds = cascadingAlerts.map((a) => a.id);

  const baseTime = rootAlert.severity === 'critical' ? 4 : 2;
  const estimatedResolutionTime = new Date(rootAlert.timestamp.getTime() + baseTime * 3600000);

  return {
    rootAlertId: rootAlert.id,
    childAlertIds,
    affectedMachineIds,
    severity: rootAlert.severity,
    startTime: rootAlert.timestamp,
    estimatedResolutionTime,
  };
}

export function getFactoryVisualizationBounds(): { width: number; height: number; padding: number } {
  return { width: 800, height: 600, padding: 50 };
}
