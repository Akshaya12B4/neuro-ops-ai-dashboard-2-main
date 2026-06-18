'use client';

import { useState, useMemo } from 'react';
import { Alert, Machine, OperationalIncident, AlertFatigueMetrics, UIMode } from '../types';
import { correlateAlerts, calculateAlertFatigueMetrics } from '../services/incident-correlation-engine';

export interface OperationalIntelligenceReturn {
  incidents: OperationalIncident[];
  metrics: AlertFatigueMetrics;
  uiMode: UIMode;
  setUIMode: (mode: UIMode) => void;
  acknowledgeIncident: (incidentId: string) => void;
  resolveIncident: (incidentId: string) => void;
  getIncidentsByMode: (mode: UIMode) => OperationalIncident[];
}

export function useOperationalIntelligence(
  alerts: Alert[],
  machines: Machine[]
): OperationalIntelligenceReturn {
  const [uiMode, setUIMode] = useState<UIMode>('operator');
  const [acknowledgedIncidents, setAcknowledgedIncidents] = useState<Set<string>>(new Set());
  const [resolvedIncidents, setResolvedIncidents] = useState<Set<string>>(new Set());

  // Correlate alerts into incidents
  const incidents = useMemo(() => {
    return correlateAlerts(alerts, machines);
  }, [alerts, machines]);

  // Calculate fatigue metrics
  const metrics = useMemo(() => {
    return calculateAlertFatigueMetrics(alerts, incidents);
  }, [alerts, incidents]);

  // Filter incidents based on UI mode
  const getIncidentsByMode = (mode: UIMode): OperationalIncident[] => {
    let filtered = incidents;

    switch (mode) {
      case 'operator':
        // Show only critical and warning incidents, unresolved
        filtered = incidents.filter(
          (i) => i.severity !== 'healthy' && !resolvedIncidents.has(i.id)
        );
        // Sort by severity and confidence
        filtered.sort((a, b) => {
          const severityOrder = { critical: 0, warning: 1, maintenance: 2, healthy: 3 };
          const aSev = severityOrder[a.severity];
          const bSev = severityOrder[b.severity];
          if (aSev !== bSev) return aSev - bSev;
          return b.confidenceScore - a.confidenceScore;
        });
        break;

      case 'engineer':
        // Show all incidents with diagnostic details
        filtered = incidents.filter((i) => !resolvedIncidents.has(i.id));
        filtered.sort((a, b) => {
          const severityOrder = { critical: 0, warning: 1, maintenance: 2, healthy: 3 };
          return severityOrder[a.severity] - severityOrder[b.severity];
        });
        break;

      case 'executive':
        // Show only critical incidents, summary view
        filtered = incidents.filter(
          (i) => i.severity === 'critical' && !resolvedIncidents.has(i.id)
        );
        break;
    }

    return filtered;
  };

  const acknowledgeIncident = (incidentId: string) => {
    setAcknowledgedIncidents((prev) => new Set(prev).add(incidentId));
  };

  const resolveIncident = (incidentId: string) => {
    setResolvedIncidents((prev) => new Set(prev).add(incidentId));
  };

  return {
    incidents: getIncidentsByMode(uiMode),
    metrics,
    uiMode,
    setUIMode,
    acknowledgeIncident,
    resolveIncident,
    getIncidentsByMode,
  };
}
