import { Machine } from '@/lib/types';
import { MachineCard } from './machine-card';

interface MachineGridProps {
  machines: Machine[];
  onMachineClick?: (machine: Machine) => void;
  criticalMachineId?: string | null;
  highlightedMachineIds?: string[];
}

export function MachineGrid({ machines, onMachineClick, criticalMachineId, highlightedMachineIds = [] }: MachineGridProps) {
  // Sort machines to put critical ones first
  const sortedMachines = [...machines].sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, maintenance: 2, healthy: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-max">
      {sortedMachines.map((machine) => (
        <MachineCard
          key={machine.id}
          machine={machine}
          onClick={() => onMachineClick?.(machine)}
          isHighlighted={machine.id === criticalMachineId}
          isDimmed={criticalMachineId !== null && !highlightedMachineIds.includes(machine.id)}
        />
      ))}
    </div>
  );
}
