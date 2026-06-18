/**
 * Factory Topology Data
 * Defines machine dependencies and relationships for incident correlation
 */

import { MachineTopology } from '../types';

export const FACTORY_TOPOLOGY: Record<string, MachineTopology> = {
  'machine-0': { // Pump-Alpha
    machineId: 'machine-0',
    dependsOn: [],
    affects: ['machine-4', 'machine-5'], // Affects Cooling-System, Blower-Delta
  },
  'machine-1': { // Compressor-Beta
    machineId: 'machine-1',
    dependsOn: [],
    affects: ['machine-2', 'machine-3'], // Affects Motor-Gamma, Turbine-Delta
  },
  'machine-2': { // Motor-Gamma
    machineId: 'machine-2',
    dependsOn: ['machine-1'],
    affects: ['machine-6'], // Affects Conveyor-Eta
  },
  'machine-3': { // Turbine-Delta
    machineId: 'machine-3',
    dependsOn: ['machine-1'],
    affects: ['machine-5'], // Affects Boiler-Epsilon
  },
  'machine-4': { // Cooling-System
    machineId: 'machine-4',
    dependsOn: ['machine-0'],
    affects: ['machine-3', 'machine-5'], // Affects Turbine-Delta, Boiler-Epsilon
  },
  'machine-5': { // Blower-Delta (or Boiler-Epsilon)
    machineId: 'machine-5',
    dependsOn: ['machine-0', 'machine-3', 'machine-4'],
    affects: ['machine-6'], // Affects downstream systems
  },
  'machine-6': { // Conveyor-Eta
    machineId: 'machine-6',
    dependsOn: ['machine-2', 'machine-5'],
    affects: [], // Terminal machine
  },
  'machine-7': { // Cutter-Theta
    machineId: 'machine-7',
    dependsOn: ['machine-6'],
    affects: [], // Terminal machine
  },
};

/**
 * Get cascading impact of a machine failure
 */
export function getCascadingImpact(machineId: string): string[] {
  const topology = FACTORY_TOPOLOGY[machineId];
  if (!topology) return [];
  
  const impacted = new Set<string>();
  const queue = [...topology.affects];
  
  while (queue.length > 0) {
    const nextId = queue.shift()!;
    if (impacted.has(nextId)) continue;
    impacted.add(nextId);
    
    const nextTopology = FACTORY_TOPOLOGY[nextId];
    if (nextTopology && nextTopology.affects) {
      nextTopology.affects.forEach((id) => {
        if (!impacted.has(id)) queue.push(id);
      });
    }
  }
  
  return Array.from(impacted);
}

/**
 * Get upstream dependencies
 */
export function getUpstreamDependencies(machineId: string): string[] {
  const topology = FACTORY_TOPOLOGY[machineId];
  if (!topology) return [];
  
  const dependencies = new Set<string>();
  const queue = [...topology.dependsOn];
  
  while (queue.length > 0) {
    const nextId = queue.shift()!;
    if (dependencies.has(nextId)) continue;
    dependencies.add(nextId);
    
    const nextTopology = FACTORY_TOPOLOGY[nextId];
    if (nextTopology && nextTopology.dependsOn) {
      nextTopology.dependsOn.forEach((id) => {
        if (!dependencies.has(id)) queue.push(id);
      });
    }
  }
  
  return Array.from(dependencies);
}
