/**
 * Incident Correlation Engine
 * Transforms individual alerts into operational incidents by detecting:
 * - Cascading failures
 * - Root causes
 * - Affected systems
 * - Machine dependencies
 */

import { Alert, Machine, OperationalIncident, MachineLifecycleState, AlertFatigueMetrics } from '../types';
import { FACTORY_TOPOLOGY } from './factory-topology-data';

/**
 * Build machine topology from static data
 */
function getMachineTopology() {
  return FACTORY_TOPOLOGY;
}

/**
 * Find root cause alert among a group of related alerts
 * Root cause is typically the earliest alert in a cascade
 */
function findRootCauseAlert(alerts: Alert[]): Alert | null {
  if (alerts.length === 0) return null;
  
  // Sort by timestamp, earliest first
  const sorted = [...alerts].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  
  return sorted[0];
}

/**
 * Find all machines affected by a root cause machine
 */
function findAffectedMachines(
  rootMachineId: string,
  allMachines: Machine[]
): string[] {
  const topology = getMachineTopology();
  const visited = new Set<string>();
  const queue = [rootMachineId];
  
  while (queue.length > 0) {
    const machineId = queue.shift()!;
    if (visited.has(machineId)) continue;
    visited.add(machineId);
    
    // Find all machines affected by this one
    const machineTopology = topology[machineId];
    if (machineTopology && machineTopology.affects) {
      machineTopology.affects.forEach((id) => {
        if (!visited.has(id)) queue.push(id);
      });
    }
  }
  
  return Array.from(visited);
}

/**
 * Calculate machine lifecycle state based on alerts and health
 */
function calculateLifecycleState(
  machine: Machine,
  relatedAlerts: Alert[]
): MachineLifecycleState {
  if (machine.severity === 'critical') return 'critical';
  if (machine.severity === 'maintenance') return 'maintenance';
  if (machine.severity === 'warning') {
    // Check if degrading (multiple related alerts)
    const recentAlerts = relatedAlerts.filter((a) => {
      const age = Date.now() - new Date(a.timestamp).getTime();
      return age < 5 * 60 * 1000; // Last 5 minutes
    });
    return recentAlerts.length > 2 ? 'degrading' : 'warning';
  }
  if (machine.healthScore < 50) return 'degrading';
  return 'healthy';
}

/**
 * Group related alerts into a single incident
 */
function groupRelatedAlerts(
  rootAlert: Alert,
  allAlerts: Alert[],
  machines: Machine[]
): Alert[] {
  const topology = getMachineTopology();
  const rootMachineTopology = topology[rootAlert.machineId];
  const affectedMachineIds = new Set<string>();
  
  affectedMachineIds.add(rootAlert.machineId);
  
  // Add all downstream affected machines
  if (rootMachineTopology && rootMachineTopology.affects) {
    rootMachineTopology.affects.forEach((id) => affectedMachineIds.add(id));
  }
  
  // Find all alerts on affected machines that occurred soon after root cause
  const rootTime = new Date(rootAlert.timestamp).getTime();
  const groupedAlerts = allAlerts.filter((alert) => {
    if (!affectedMachineIds.has(alert.machineId)) return false;
    
    const alertTime = new Date(alert.timestamp).getTime();
    const timeDiff = alertTime - rootTime;
    
    // Accept alerts within 10 minutes after root cause
    return timeDiff >= 0 && timeDiff < 10 * 60 * 1000;
  });
  
  return [rootAlert, ...groupedAlerts.filter((a) => a.id !== rootAlert.id)];
}

/**
 * Generate AI recommended actions based on incident pattern
 */
function generateRecommendedActions(
  incident: Partial<OperationalIncident>,
  machines: Machine[]
): string[] {
  const actions: string[] = [];
  
  const rootMachine = machines.find((m) => m.id === incident.rootCauseMachineId);
  if (!rootMachine) return actions;
  
  // Temperature-related
  if (incident.description?.includes('temperature') || incident.description?.includes('cooling')) {
    actions.push('Reduce operational load by 20% to lower thermal stress');
    actions.push('Verify cooling system function and fluid levels');
    actions.push('Check for blockages in heat exchange pathways');
  }
  
  // Pressure-related
  if (incident.description?.includes('pressure') || incident.description?.includes('pump')) {
    actions.push('Inspect pump seals and gaskets for degradation');
    actions.push('Reduce system pressure gradually to safe levels');
    actions.push('Schedule maintenance within 2 hours');
  }
  
  // Vibration-related
  if (incident.description?.includes('vibration') || incident.description?.includes('bearing')) {
    actions.push('Check bearing alignment and lubrication');
    actions.push('Reduce RPM to minimum safe operating level');
    actions.push('Plan immediate bearing replacement');
  }
  
  // Health/RPM issues
  if (rootMachine.healthScore < 60) {
    actions.push(`Machine operating below optimal health (${rootMachine.healthScore}%)`);
    actions.push('Schedule full diagnostic inspection');
  }
  
  return actions.length > 0 ? actions : ['Monitor situation closely', 'Prepare maintenance team'];
}

/**
 * Create an operational incident from grouped alerts
 */
function createIncident(
  rootAlert: Alert,
  groupedAlerts: Alert[],
  machines: Machine[]
): OperationalIncident {
  const rootMachine = machines.find((m) => m.id === rootAlert.machineId);
  const affectedMachineIds = findAffectedMachines(rootAlert.machineId, machines);
  
  const incidentTitle = generateIncidentTitle(rootAlert, rootMachine);
  const incidentDescription = generateIncidentDescription(rootAlert, groupedAlerts, machines);
  
  const incident: Partial<OperationalIncident> = {
    id: `incident-${rootAlert.id}`,
    rootCauseAlertId: rootAlert.id,
    title: incidentTitle,
    description: incidentDescription,
    rootCauseMachineId: rootAlert.machineId,
    affectedMachineIds,
    severity: rootAlert.severity,
    startTime: new Date(rootAlert.timestamp),
    cascadingAlerts: groupedAlerts,
    confidenceScore: Math.min(95, 70 + groupedAlerts.length * 5),
    estimatedImpact: generateImpactStatement(groupedAlerts, affectedMachineIds),
    machineLifecycleState: rootMachine ? calculateLifecycleState(rootMachine, groupedAlerts) : 'warning',
  };
  
  incident.recommendedActions = generateRecommendedActions(incident, machines);
  
  return incident as OperationalIncident;
}

/**
 * Generate human-readable incident title
 */
function generateIncidentTitle(alert: Alert, machine?: Machine): string {
  const machineName = machine?.name || 'Unknown Machine';
  
  if (alert.category === 'temperature') return `${machineName} Thermal Escalation`;
  if (alert.category === 'pressure') return `${machineName} Pressure System Cascade`;
  if (alert.category === 'vibration') return `${machineName} Mechanical Instability`;
  if (alert.category === 'rpm') return `${machineName} Speed Degradation`;
  if (alert.category === 'health') return `${machineName} System Health Critical`;
  
  return `${machineName} Operational Incident`;
}

/**
 * Generate incident description
 */
function generateIncidentDescription(
  rootAlert: Alert,
  groupedAlerts: Alert[],
  machines: Machine[]
): string {
  const cascadeCount = groupedAlerts.length - 1;
  const uniqueMachines = new Set(groupedAlerts.map((a) => a.machineId)).size;
  
  if (cascadeCount > 0) {
    return `${rootAlert.message} This has triggered ${cascadeCount} cascading alerts affecting ${uniqueMachines} machine(s) in the system.`;
  }
  
  return rootAlert.message;
}

/**
 * Generate impact statement
 */
function generateImpactStatement(groupedAlerts: Alert[], affectedMachines: string[]): string {
  const impactLevel = affectedMachines.length > 5 ? 'severe' : affectedMachines.length > 2 ? 'significant' : 'localized';
  return `${impactLevel.charAt(0).toUpperCase() + impactLevel.slice(1)} impact across ${affectedMachines.length} system(s)`;
}

/**
 * Correlate all alerts into incidents
 */
export function correlateAlerts(alerts: Alert[], machines: Machine[]): OperationalIncident[] {
  if (alerts.length === 0) return [];
  
  // Start with critical and warning alerts
  const significantAlerts = alerts.filter((a) => a.severity !== 'healthy' && !a.resolved);
  
  if (significantAlerts.length === 0) return [];
  
  const incidents: OperationalIncident[] = [];
  const processedAlertIds = new Set<string>();
  
  // Sort by severity and timestamp
  significantAlerts.sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, maintenance: 2, healthy: 3 };
    const aSev = severityOrder[a.severity];
    const bSev = severityOrder[b.severity];
    if (aSev !== bSev) return aSev - bSev;
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });
  
  // Process each unprocessed alert
  for (const alert of significantAlerts) {
    if (processedAlertIds.has(alert.id)) continue;
    
    // Find related alerts
    const groupedAlerts = groupRelatedAlerts(alert, significantAlerts, machines);
    
    // Mark all as processed
    groupedAlerts.forEach((a) => processedAlertIds.add(a.id));
    
    // Create incident
    const incident = createIncident(alert, groupedAlerts, machines);
    incidents.push(incident);
  }
  
  return incidents;
}

/**
 * Calculate alert fatigue metrics
 */
export function calculateAlertFatigueMetrics(
  alerts: Alert[],
  incidents: OperationalIncident[]
): AlertFatigueMetrics {
  const totalAlerts = alerts.filter((a) => !a.resolved).length;
  const totalIncidents = incidents.length;
  
  // Calculate root cause distribution
  const rootCauseCounts: Record<string, number> = {};
  incidents.forEach((incident) => {
    rootCauseCounts[incident.rootCauseMachineId] = (rootCauseCounts[incident.rootCauseMachineId] || 0) + 1;
  });
  
  const topRootCauses = Object.entries(rootCauseCounts)
    .map(([machineId, count]) => ({
      machineId,
      machineName: `Machine-${machineId.split('-')[1]}`,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
  const averageAlertsPerIncident = totalIncidents > 0 ? totalAlerts / totalIncidents : 0;
  const noiseReduction = totalAlerts > 0 ? Math.round(((totalAlerts - totalIncidents) / totalAlerts) * 100) : 0;
  
  return {
    incomingAlerts: totalAlerts,
    operationalIncidents: totalIncidents,
    noiseReduction: Math.max(0, noiseReduction),
    averageIncidentsPerAlert: Math.round(averageAlertsPerIncident * 100) / 100,
    topRootCauses,
  };
}
