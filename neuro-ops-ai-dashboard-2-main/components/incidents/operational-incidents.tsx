'use client';

import { OperationalIncident, Machine, UIMode } from '@/lib/types';
import { AlertTriangle, CheckCircle, AlertCircle, Zap, TrendingDown, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface OperationalIncidentsProps {
  incidents: OperationalIncident[];
  machines: Machine[];
  uiMode: UIMode;
  onAcknowledge?: (incidentId: string) => void;
  onResolve?: (incidentId: string) => void;
  acknowledgedIncidents?: Set<string>;
  resolvedIncidents?: Set<string>;
}

const modeConfig = {
  operator: {
    title: 'OPERATIONAL INCIDENTS',
    subtitle: 'Critical incidents requiring immediate action',
  },
  engineer: {
    title: 'INCIDENT ANALYSIS',
    subtitle: 'Detailed diagnostic view with root cause analysis',
  },
  executive: {
    title: 'BUSINESS IMPACT SUMMARY',
    subtitle: 'Critical incidents affecting operations',
  },
};

function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'critical':
      return 'text-red-400';
    case 'warning':
      return 'text-yellow-400';
    case 'maintenance':
      return 'text-blue-400';
    default:
      return 'text-emerald-400';
  }
}

function getSeverityBgColor(severity: string): string {
  switch (severity) {
    case 'critical':
      return 'bg-red-500/10 border-red-500/30';
    case 'warning':
      return 'bg-yellow-500/10 border-yellow-500/30';
    case 'maintenance':
      return 'bg-blue-500/10 border-blue-500/30';
    default:
      return 'bg-emerald-500/10 border-emerald-500/30';
  }
}

function IncidentCard({
  incident,
  machines,
  uiMode,
  onAcknowledge,
  onResolve,
  isAcknowledged,
  isResolved,
}: {
  incident: OperationalIncident;
  machines: Machine[];
  uiMode: UIMode;
  onAcknowledge?: (id: string) => void;
  onResolve?: (id: string) => void;
  isAcknowledged: boolean;
  isResolved: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const rootCauseMachine = machines.find((m) => m.id === incident.rootCauseMachineId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`glass border rounded-lg p-6 ${getSeverityBgColor(incident.severity)} ${
        isResolved ? 'opacity-50' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className={`p-2 rounded-lg ${getSeverityBgColor(incident.severity)}`}>
            {incident.severity === 'critical' ? (
              <AlertTriangle className={`w-5 h-5 ${getSeverityColor(incident.severity)}`} />
            ) : (
              <AlertCircle className={`w-5 h-5 ${getSeverityColor(incident.severity)}`} />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">{incident.title}</h3>
            <p className={`text-sm mt-1 ${getSeverityColor(incident.severity)}`}>
              Root Cause: {rootCauseMachine?.name || 'Unknown'}
            </p>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="flex flex-col items-end gap-2">
          <span className="text-xs font-semibold px-2 py-1 rounded bg-white/10">
            {incident.confidenceScore}% Confidence
          </span>
        </div>
      </div>

      {/* Description and Impact */}
      <div className="mb-4 space-y-2">
        <p className="text-sm text-muted-foreground">{incident.description}</p>
        <div className="flex items-center gap-2 text-sm">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span className="text-yellow-400">{incident.estimatedImpact}</span>
        </div>
      </div>

      {/* Affected Machines */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-2">
          AFFECTED SYSTEMS ({incident.affectedMachineIds.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {incident.affectedMachineIds.map((machineId) => {
            const machine = machines.find((m) => m.id === machineId);
            return (
              <div
                key={machineId}
                className="text-xs px-3 py-1.5 rounded border border-white/10 bg-white/5"
              >
                {machine?.name || machineId}
              </div>
            );
          })}
        </div>
      </div>

      {/* Operator Mode: Recommended Actions */}
      {uiMode === 'operator' && incident.recommendedActions.length > 0 && (
        <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <p className="text-sm font-semibold text-emerald-400">Recommended Actions</p>
          </div>
          <ul className="space-y-1">
            {incident.recommendedActions.slice(0, 3).map((action, idx) => (
              <li key={idx} className="text-sm text-emerald-300 flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Engineer Mode: Detailed Analytics */}
      {uiMode === 'engineer' && (
        <div className="mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded p-3">
              <p className="text-xs text-muted-foreground">Cascading Alerts</p>
              <p className="text-lg font-semibold text-foreground mt-1">
                {incident.cascadingAlerts.length}
              </p>
            </div>
            <div className="bg-white/5 rounded p-3">
              <p className="text-xs text-muted-foreground">System State</p>
              <p className="text-lg font-semibold text-foreground mt-1">
                {incident.machineLifecycleState}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Details */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-3"
      >
        {expanded ? 'Hide Details' : 'Show Details'}
      </button>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-white/10 pt-4 mt-4 space-y-3"
        >
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">Timeline</p>
            <p className="text-sm text-muted-foreground">
              Started: {new Date(incident.startTime).toLocaleString()}
            </p>
            {incident.acknowledgedAt && (
              <p className="text-sm text-muted-foreground">
                Acknowledged: {new Date(incident.acknowledgedAt).toLocaleString()}
              </p>
            )}
          </div>

          {incident.recommendedActions.length > 3 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">All Recommended Actions</p>
              <ul className="space-y-1">
                {incident.recommendedActions.map((action, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="mt-0.5">→</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}

      {/* Action Buttons */}
      {!isResolved && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
          {!isAcknowledged && (
            <button
              onClick={() => onAcknowledge?.(incident.id)}
              className="flex-1 px-3 py-2 text-sm rounded bg-blue-500/20 border border-blue-500/50 text-blue-300 hover:bg-blue-500/30 transition-colors"
            >
              Acknowledge
            </button>
          )}
          <button
            onClick={() => onResolve?.(incident.id)}
            className="flex-1 px-3 py-2 text-sm rounded bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30 transition-colors"
          >
            Mark Resolved
          </button>
        </div>
      )}
    </motion.div>
  );
}

export function OperationalIncidents({
  incidents,
  machines,
  uiMode,
  onAcknowledge,
  onResolve,
  acknowledgedIncidents = new Set(),
  resolvedIncidents = new Set(),
}: OperationalIncidentsProps) {
  const config = modeConfig[uiMode];

  if (incidents.length === 0) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{config.title}</h2>
          <p className="text-muted-foreground mt-1">{config.subtitle}</p>
        </div>
        <div className="glass border border-emerald-500/30 rounded-lg p-12 text-center">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
          <p className="text-lg font-semibold text-emerald-400">All Systems Nominal</p>
          <p className="text-sm text-muted-foreground mt-2">
            No operational incidents detected. Systems operating within normal parameters.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{config.title}</h2>
        <p className="text-muted-foreground mt-1">{config.subtitle}</p>
      </div>

      <div className="grid gap-4">
        {incidents.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            machines={machines}
            uiMode={uiMode}
            onAcknowledge={onAcknowledge}
            onResolve={onResolve}
            isAcknowledged={acknowledgedIncidents.has(incident.id)}
            isResolved={resolvedIncidents.has(incident.id)}
          />
        ))}
      </div>
    </div>
  );
}
