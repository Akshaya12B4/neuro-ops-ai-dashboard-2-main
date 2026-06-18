'use client';

import { useEffect } from 'react';
import { Alert, Machine } from '@/lib/types';
import { useCriticalMode } from '@/lib/contexts/critical-mode-context';
import { getCascadingImpact } from '@/lib/services/factory-topology-data';

interface CriticalModeHandlerProps {
  machines: Machine[];
  alerts: Alert[];
  children: React.ReactNode;
}

/**
 * Adaptive Critical Mode Handler
 * Monitors for critical incidents and activates visual focus modes
 */
export function CriticalModeHandler({ machines, alerts, children }: CriticalModeHandlerProps) {
  const { state, setCriticalMode, clearCriticalMode } = useCriticalMode();

  useEffect(() => {
    // Find critical alerts
    const criticalAlerts = alerts.filter(
      (a) => a.severity === 'critical' && !a.resolved
    );

    if (criticalAlerts.length === 0) {
      // No critical issues, clear critical mode
      if (state.isActive) {
        clearCriticalMode();
      }
      return;
    }

    // Get the most recent critical alert
    const mostRecentCritical = criticalAlerts.reduce((prev, current) => {
      const prevTime = new Date(prev.timestamp).getTime();
      const currentTime = new Date(current.timestamp).getTime();
      return currentTime > prevTime ? current : prev;
    });

    // Get affected machines
    const affectedMachines = getCascadingImpact(mostRecentCritical.machineId);
    const cascadeLevel = Math.min(3, Math.ceil(affectedMachines.length / 3) + 1);

    // Activate critical mode
    setCriticalMode(
      mostRecentCritical.machineId,
      affectedMachines,
      cascadeLevel
    );
  }, [alerts, state.isActive, setCriticalMode, clearCriticalMode]);

  return <>{children}</>;
}

interface CriticalModeOverlayProps {
  isActive: boolean;
  machineId?: string;
  machines: Machine[];
}

/**
 * Visual overlay for critical mode - enlarges critical machine cards
 * and dims unrelated systems
 */
export function CriticalModeOverlay({
  isActive,
  machineId,
  machines,
}: CriticalModeOverlayProps) {
  if (!isActive || !machineId) return null;

  const criticalMachine = machines.find((m) => m.id === machineId);
  const affectedMachines = getCascadingImpact(machineId);

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      {/* Darkened background for non-affected machines */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Highlight critical machine */}
      {criticalMachine && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="absolute animate-pulse bg-red-500/20 blur-3xl"
            style={{
              width: '400px',
              height: '400px',
              borderRadius: '50%',
              pointerEvents: 'none',
            }}
          />
        </div>
      )}
    </div>
  );
}
