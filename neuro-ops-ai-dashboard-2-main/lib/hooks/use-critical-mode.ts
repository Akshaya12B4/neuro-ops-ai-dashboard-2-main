'use client';

import { useState, useEffect } from 'react';
import { Machine } from '../types';
import { findRelatedMachines, buildMachineTopology } from '../factory-topology';

export function useCriticalMode(machines: Machine[]) {
  const [criticalMachineId, setCriticalMachineId] = useState<string | null>(null);
  const [relatedMachines, setRelatedMachines] = useState<string[]>([]);
  const [topology] = useState(() => buildMachineTopology());

  // Auto-detect first critical machine
  useEffect(() => {
    const critical = machines.find((m) => m.severity === 'critical');
    if (critical) {
      setCriticalMachineId(critical.id);
      const related = findRelatedMachines(critical.id, topology);
      setRelatedMachines([critical.id, ...related.downstream, ...related.upstream]);
    } else {
      setCriticalMachineId(null);
      setRelatedMachines([]);
    }
  }, [machines, topology]);

  const setCritical = (machineId: string | null) => {
    if (machineId) {
      setCriticalMachineId(machineId);
      const related = findRelatedMachines(machineId, topology);
      setRelatedMachines([machineId, ...related.downstream, ...related.upstream]);
    } else {
      setCriticalMachineId(null);
      setRelatedMachines([]);
    }
  };

  const isHighlighted = (machineId: string) => machineId === criticalMachineId;
  const isDimmed = (machineId: string) =>
    criticalMachineId !== null && !relatedMachines.includes(machineId);

  return {
    criticalMachineId,
    relatedMachines,
    isHighlighted,
    isDimmed,
    setCritical,
  };
}
