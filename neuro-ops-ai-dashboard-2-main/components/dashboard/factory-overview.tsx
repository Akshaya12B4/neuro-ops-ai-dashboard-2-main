'use client';

import { Machine } from '@/lib/types';
import { MachineGrid } from '../machines/machine-grid';
import { FactoryMap } from '../factory/factory-map';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface FactoryOverviewProps {
  machines: Machine[];
  onMachineClick?: (machine: Machine) => void;
  criticalMachineId?: string | null;
  highlightedMachineIds?: string[];
}

export function FactoryOverview({ 
  machines, 
  onMachineClick, 
  criticalMachineId,
  highlightedMachineIds = []
}: FactoryOverviewProps) {
  const [showMap, setShowMap] = useState(true);
  const criticalCount = machines.filter((m) => m.severity === 'critical').length;
  const warningCount = machines.filter((m) => m.severity === 'warning').length;

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-foreground">Factory Operations</h1>
            <div className="flex items-center gap-4">
              {(criticalCount > 0 || warningCount > 0) && (
                <div className="flex gap-4 text-sm">
                  {criticalCount > 0 && (
                    <div className="flex items-center gap-2 text-red-400">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      {criticalCount} Critical
                    </div>
                  )}
                  {warningCount > 0 && (
                    <div className="flex items-center gap-2 text-amber-400">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      {warningCount} Warning
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={() => setShowMap(!showMap)}
                className="text-xs px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 text-foreground transition-colors flex items-center gap-2"
              >
                {showMap ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide Map
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Show Map
                  </>
                )}
              </button>
            </div>
          </div>
          <p className="text-muted-foreground">
            Real-time monitoring of all industrial machines
          </p>
        </div>

        {/* Factory Map */}
        {showMap && (
          <div className="mb-8">
            <FactoryMap 
              machines={machines} 
              criticalMachineId={criticalMachineId}
              relatedMachineIds={highlightedMachineIds}
              onMachineSelect={(id) => {
                const machine = machines.find(m => m.id === id);
                if (machine) onMachineClick?.(machine);
              }}
            />
          </div>
        )}

        {/* Machine Grid */}
        <MachineGrid 
          machines={machines} 
          onMachineClick={onMachineClick}
          criticalMachineId={criticalMachineId}
          highlightedMachineIds={highlightedMachineIds}
        />
      </div>
    </div>
  );
}
