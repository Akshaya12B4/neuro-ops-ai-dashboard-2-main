'use client';

import React from 'react';
import { Alert, IncidentChain, Machine } from '@/lib/types';
import { motion } from 'framer-motion';
import { ChevronDown, AlertCircle } from 'lucide-react';

interface IncidentChainVisualizationProps {
  incidentChains: IncidentChain[];
  alerts: Alert[];
  machines: Machine[];
}

export function IncidentChainVisualization({
  incidentChains,
  alerts,
  machines,
}: IncidentChainVisualizationProps) {
  const machineMap = new Map(machines.map((m) => [m.id, m]));

  const severityColors = {
    healthy: 'from-green-500/20 to-green-500/5 border-green-500/30 text-green-300',
    warning: 'from-yellow-500/20 to-yellow-500/5 border-yellow-500/30 text-yellow-300',
    critical: 'from-red-500/20 to-red-500/5 border-red-500/30 text-red-300',
    maintenance: 'from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-300',
  };

  const getTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  if (incidentChains.length === 0) {
    return (
      <div className="glass rounded-lg p-6 flex items-center justify-center min-h-[200px] text-center">
        <div className="text-muted-foreground">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>No incident chains detected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {incidentChains.map((incident, idx) => {
        const rootAlert = alerts.find((a) => a.id === incident.rootAlertId);
        const childAlerts = alerts.filter((a) => incident.childAlertIds.includes(a.id));

        if (!rootAlert) return null;

        const rootMachine = machineMap.get(rootAlert.machineId);

        return (
          <motion.div
            key={incident.rootAlertId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`glass rounded-lg border-l-4 overflow-hidden ${
              incident.severity === 'critical'
                ? 'border-l-red-500 bg-gradient-to-r from-red-500/10 to-transparent'
                : incident.severity === 'warning'
                  ? 'border-l-yellow-500 bg-gradient-to-r from-yellow-500/10 to-transparent'
                  : 'border-l-blue-500 bg-gradient-to-r from-blue-500/10 to-transparent'
            }`}
          >
            {/* Header */}
            <div className="p-4 border-b border-white/5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        incident.severity === 'critical'
                          ? 'bg-red-500 animate-pulse'
                          : incident.severity === 'warning'
                            ? 'bg-yellow-500'
                            : 'bg-blue-500'
                      }`}
                    />
                    <h3 className="font-semibold text-foreground truncate">
                      {rootMachine?.name || 'Unknown Machine'} - Root Cause Alert
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{rootAlert.message}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-medium text-accent">
                    {incident.severity.toUpperCase()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {getTimeAgo(rootAlert.timestamp)}
                  </div>
                </div>
              </div>

              {/* Incident metadata */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="bg-black/20 rounded px-2 py-1">
                  <div className="text-muted-foreground">Affected</div>
                  <div className="font-semibold text-foreground">
                    {incident.affectedMachineIds.length} machines
                  </div>
                </div>
                <div className="bg-black/20 rounded px-2 py-1">
                  <div className="text-muted-foreground">Duration</div>
                  <div className="font-semibold text-foreground">
                    {incident.estimatedResolutionTime
                      ? Math.round(
                          (incident.estimatedResolutionTime.getTime() - incident.startTime.getTime()) /
                            3600000
                        )
                      : '—'}{' '}
                    hrs
                  </div>
                </div>
                <div className="bg-black/20 rounded px-2 py-1">
                  <div className="text-muted-foreground">Cascades</div>
                  <div className="font-semibold text-foreground">{childAlerts.length}</div>
                </div>
              </div>
            </div>

            {/* Cascade visualization */}
            {childAlerts.length > 0 && (
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <ChevronDown className="w-4 h-4" />
                  Cascading Failures
                </div>

                {childAlerts.slice(0, 3).map((childAlert, childIdx) => {
                  const childMachine = machineMap.get(childAlert.machineId);
                  return (
                    <motion.div
                      key={childAlert.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + childIdx * 0.05 }}
                      className="ml-6 pl-3 border-l border-white/10 text-sm"
                    >
                      <div className="flex items-start gap-2">
                        <div
                          className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            childAlert.severity === 'critical'
                              ? 'bg-red-500'
                              : 'bg-yellow-500'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-foreground/90">
                            <span className="font-medium">{childMachine?.name || 'Unknown'}</span>{' '}
                            <span className="text-muted-foreground">- {childAlert.category}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getTimeAgo(childAlert.timestamp)}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {childAlerts.length > 3 && (
                  <div className="ml-6 pl-3 text-xs text-muted-foreground italic">
                    +{childAlerts.length - 3} more cascading alerts
                  </div>
                )}
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
