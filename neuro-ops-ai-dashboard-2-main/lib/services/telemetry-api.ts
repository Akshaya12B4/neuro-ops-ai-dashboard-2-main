/**
 * Telemetry API Service
 * Fetches real-time machine telemetry data from the backend FastAPI server
 */

import { Machine, Alert, Insight, TelemetryPoint, Severity } from '../types';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

interface BackendMachine {
  machine: string;
  severity: string;
  health_score: number;
  temperature: number;
  pressure: number;
  rpm: number;
  vibration: number;
}

interface BackendMachinesResponse {
  machines: BackendMachine[];
}

/**
 * Convert backend severity string to frontend Severity type
 */
function mapSeverity(severity: string): Severity {
  const severityMap: Record<string, Severity> = {
    critical: 'critical',
    warning: 'warning',
    healthy: 'healthy',
    maintenance: 'maintenance',
  };
  return severityMap[severity.toLowerCase()] || 'healthy';
}

/**
 * Fetch live machine telemetry from backend
 */
export async function fetchMachines(): Promise<Machine[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/machines/live`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`[v0] Backend fetch failed: ${response.status}`);
      return [];
    }

    const data: BackendMachinesResponse = await response.json();

    // Map backend data to frontend Machine type
    const machines: Machine[] = data.machines.map((backendMachine, index) => {
      // Generate unique ID from machine name
      const id = `machine-${index}`;
      
      return {
        id,
        name: backendMachine.machine,
        location: `Zone-${String.fromCharCode(65 + (index % 26))}`, // Zone-A, Zone-B, etc.
        severity: mapSeverity(backendMachine.severity),
        healthScore: backendMachine.health_score,
        temperature: Math.round(backendMachine.temperature * 10) / 10,
        pressure: Math.round(backendMachine.pressure * 10) / 10,
        rpm: Math.round(backendMachine.rpm),
        vibration: Math.round(backendMachine.vibration * 10) / 10,
        lastUpdate: new Date(),
        uptime: Math.floor(Math.random() * 8700) + 100,
      };
    });

    console.log(`[v0] Fetched ${machines.length} machines from backend`);
    return machines;
  } catch (error) {
    console.error('[v0] Error fetching machines:', error);
    return [];
  }
}

/**
 * Generate alerts based on current machine states
 * This runs on the frontend as alerts are derived from telemetry
 */
export function generateAlertsFromMachines(machines: Machine[]): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date();

  machines.forEach((machine, index) => {
    // Create alert if machine is in warning or critical state
    if (machine.severity === 'warning' || machine.severity === 'critical') {
      const alertId = `alert-${machine.id}-${index}`;
      
      let message = '';
      let category: 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health' = 'health';

      if (machine.temperature > 90) {
        message = `High temperature detected: ${machine.temperature}°C`;
        category = 'temperature';
      } else if (machine.vibration > 8) {
        message = `Excessive vibration detected: ${machine.vibration}mm/s`;
        category = 'vibration';
      } else if (machine.pressure > 95) {
        message = `High pressure detected: ${machine.pressure}psi`;
        category = 'pressure';
      } else if (machine.rpm > 2000) {
        message = `High RPM detected: ${machine.rpm}`;
        category = 'rpm';
      } else {
        message = `Machine health score low: ${machine.healthScore}%`;
        category = 'health';
      }

      alerts.push({
        id: alertId,
        machineId: machine.id,
        severity: machine.severity,
        message,
        timestamp: now,
        resolved: false,
        category,
      });
    }
  });

  return alerts;
}

/**
 * Generate AI insights based on machine states and alerts
 */
export function generateInsightsFromMachines(
  machines: Machine[],
  alerts: Alert[]
): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();

  machines.forEach((machine) => {
    // Generate insight for critical machines
    if (machine.severity === 'critical') {
      insights.push({
        id: `insight-${machine.id}-critical`,
        machineId: machine.id,
        title: 'Immediate Intervention Required',
        description: `${machine.name} is operating at critical levels. Temperature: ${machine.temperature}°C, Health: ${machine.healthScore}%`,
        recommendedAction: 'Schedule immediate maintenance or reduce operational load',
        timestamp: now,
        confidence: 95,
      });
    }

    // Generate insight for machines with health declining
    if (machine.severity === 'warning' && machine.healthScore < 60) {
      insights.push({
        id: `insight-${machine.id}-degrading`,
        machineId: machine.id,
        title: 'Predictive Maintenance Recommended',
        description: `${machine.name} health is declining (${machine.healthScore}%). Predict failure within 7-14 days if not addressed.`,
        recommendedAction: 'Schedule preventive maintenance in next 24-48 hours',
        timestamp: now,
        confidence: 85,
      });
    }

    // Generate insight for machines approaching limits
    if (machine.temperature > 85 || machine.pressure > 90 || machine.vibration > 7) {
      insights.push({
        id: `insight-${machine.id}-approaching`,
        machineId: machine.id,
        title: 'Operating Parameters Approaching Limits',
        description: `${machine.name} is approaching operational limits. Review load balancing and cooling systems.`,
        recommendedAction: 'Verify cooling systems and consider load redistribution',
        timestamp: now,
        confidence: 75,
      });
    }
  });

  // Add system-level insights
  const criticalCount = machines.filter((m) => m.severity === 'critical').length;
  const warningCount = machines.filter((m) => m.severity === 'warning').length;
  const avgHealth = Math.round(
    machines.reduce((sum, m) => sum + m.healthScore, 0) / machines.length
  );

  if (criticalCount > 0) {
    insights.push({
      id: 'insight-system-critical',
      machineId: 'system',
      title: 'System Alert: Multiple Critical Machines',
      description: `${criticalCount} machine${criticalCount > 1 ? 's' : ''} operating at critical levels. Average factory health: ${avgHealth}%`,
      recommendedAction: 'Activate incident response protocol and contact operations team',
      timestamp: now,
      confidence: 98,
    });
  }

  return insights.slice(0, 10); // Limit to 10 most important insights
}

/**
 * Generate mock telemetry history (frontend-only calculation)
 * This creates a historical view of the current data
 */
export function generateTelemetryHistory(machines: Machine[]): TelemetryPoint[] {
  const history: TelemetryPoint[] = [];
  const now = new Date();

  // Create 24 data points (2 hours of data)
  for (let i = 23; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 5 * 60000); // 5 minute intervals
    const point: TelemetryPoint = {
      timestamp: timestamp.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    // Add temperature data for each machine with slight variation
    machines.forEach((machine) => {
      const variance = Math.sin(i * 0.3) * 3 + (Math.random() - 0.5) * 5;
      point[machine.id] = Math.max(50, Math.min(120, machine.temperature + variance));
    });

    history.push(point);
  }

  return history;
}
