'use client';

import { AlertFatigueMetrics } from '@/lib/types';
import { TrendingDown, AlertTriangle, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface IncidentMetricsProps {
  metrics: AlertFatigueMetrics;
}

export function IncidentMetrics({ metrics }: IncidentMetricsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Incoming Alerts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
        className="glass border border-yellow-500/30 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Incoming Alerts</span>
          <AlertTriangle className="w-4 h-4 text-yellow-400" />
        </div>
        <p className="text-3xl font-bold text-yellow-400">{metrics.incomingAlerts}</p>
        <p className="text-xs text-muted-foreground mt-2">Real-time alert stream</p>
      </motion.div>

      {/* Operational Incidents */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass border border-red-500/30 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Incidents</span>
          <Zap className="w-4 h-4 text-red-400" />
        </div>
        <p className="text-3xl font-bold text-red-400">{metrics.operationalIncidents}</p>
        <p className="text-xs text-muted-foreground mt-2">Correlated operational issues</p>
      </motion.div>

      {/* Noise Reduction */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass border border-emerald-500/30 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Noise Reduction</span>
          <TrendingDown className="w-4 h-4 text-emerald-400" />
        </div>
        <p className="text-3xl font-bold text-emerald-400">{metrics.noiseReduction}%</p>
        <p className="text-xs text-muted-foreground mt-2">Alert fatigue reduction</p>
      </motion.div>

      {/* Avg Alerts per Incident */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass border border-blue-500/30 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Alerts/Incident</span>
          <Zap className="w-4 h-4 text-blue-400" />
        </div>
        <p className="text-3xl font-bold text-blue-400">{metrics.averageIncidentsPerAlert}</p>
        <p className="text-xs text-muted-foreground mt-2">Correlation ratio</p>
      </motion.div>
    </div>
  );
}

export function TopRootCausesPanel({ metrics }: IncidentMetricsProps) {
  if (metrics.topRootCauses.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass border border-white/10 rounded-lg p-6 mb-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-4">Top Root Causes</h3>
      <div className="space-y-3">
        {metrics.topRootCauses.map((cause, index) => (
          <motion.div
            key={cause.machineId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-3 rounded bg-white/5 border border-white/10"
          >
            <span className="font-medium text-foreground">{cause.machineName}</span>
            <div className="flex items-center gap-3">
              <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(cause.count / 10) * 100}%` }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-yellow-500 to-red-500 rounded-full"
                />
              </div>
              <span className="text-sm font-semibold text-yellow-400 w-8 text-right">{cause.count}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
