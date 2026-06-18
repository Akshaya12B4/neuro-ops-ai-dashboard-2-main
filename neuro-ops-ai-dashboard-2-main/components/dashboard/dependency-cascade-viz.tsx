'use client';

import { motion } from 'framer-motion';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { Machine, OperationalIncident } from '@/lib/types';
import { getCascadingImpact } from '@/lib/services/factory-topology-data';

interface DependencyCascadeVizProps {
  incident: OperationalIncident;
  machines: Machine[];
}

/**
 * Visualizes the cascade of failures from root cause to affected machines
 */
export function DependencyCascadeViz({ incident, machines }: DependencyCascadeVizProps) {
  const rootMachine = machines.find((m) => m.id === incident.rootCauseMachineId);
  const affectedIds = getCascadingImpact(incident.rootCauseMachineId);
  const affectedMachines = affectedIds
    .map((id) => machines.find((m) => m.id === id))
    .filter(Boolean) as Machine[];

  if (!rootMachine) return null;

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-4 mt-4">
      <p className="text-xs font-semibold text-muted-foreground mb-3">FAILURE CASCADE</p>

      <div className="flex flex-wrap items-center gap-2">
        {/* Root Cause */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 px-3 py-2 rounded bg-red-500/20 border border-red-500/30"
        >
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span className="text-sm font-semibold text-red-300">{rootMachine.name}</span>
        </motion.div>

        {/* Cascade arrows and affected machines */}
        {affectedMachines.slice(0, 3).map((machine, index) => (
          <motion.div
            key={machine.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: (index + 1) * 0.1 }}
            className="flex items-center gap-2"
          >
            {/* Arrow */}
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <ArrowRight className="w-4 h-4 text-yellow-400" />
            </motion.div>

            {/* Affected machine */}
            <div className="px-3 py-2 rounded bg-yellow-500/20 border border-yellow-500/30">
              <span className="text-sm font-semibold text-yellow-300">{machine.name}</span>
            </div>
          </motion.div>
        ))}

        {/* More indicator */}
        {affectedMachines.length > 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs text-muted-foreground font-semibold"
          >
            +{affectedMachines.length - 3} more
          </motion.div>
        )}
      </div>
    </div>
  );
}

/**
 * Timeline visualization of incident progression
 */
export function IncidentProgressionTimeline({ incident }: { incident: OperationalIncident }) {
  const events = [
    {
      label: 'Initiated',
      timestamp: incident.startTime,
      color: 'bg-red-500',
      status: 'complete',
    },
    {
      label: 'Escalated',
      timestamp: new Date(incident.startTime.getTime() + 2 * 60 * 1000), // 2 min later
      color: 'bg-yellow-500',
      status: incident.acknowledgedAt ? 'complete' : 'pending',
    },
    {
      label: 'Acknowledged',
      timestamp: incident.acknowledgedAt || new Date(),
      color: 'bg-blue-500',
      status: incident.resolvedAt ? 'complete' : 'pending',
    },
    {
      label: 'Resolved',
      timestamp: incident.resolvedAt || new Date(),
      color: 'bg-emerald-500',
      status: incident.resolvedAt ? 'complete' : 'pending',
    },
  ];

  return (
    <div className="mt-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground">INCIDENT TIMELINE</p>
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-6 bottom-0 w-0.5 bg-white/10" />

        {/* Timeline events */}
        <div className="space-y-4">
          {events.map((event, index) => (
            <motion.div
              key={event.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 pl-16"
            >
              {/* Dot */}
              <div
                className={`absolute left-0 w-9 h-9 rounded-full border-2 border-white/20 flex items-center justify-center ${event.color}/20`}
              >
                <div className={`w-3 h-3 rounded-full ${event.color}`} />
              </div>

              {/* Label */}
              <div>
                <p className="text-sm font-medium text-foreground">{event.label}</p>
                <p className="text-xs text-muted-foreground">
                  {event.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
