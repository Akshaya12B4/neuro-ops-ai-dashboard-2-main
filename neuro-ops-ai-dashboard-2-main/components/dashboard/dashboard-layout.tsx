'use client';

import { useState, useMemo } from 'react';
import { Alert, Insight, Machine, TelemetryPoint, IncidentChain } from '@/lib/types';
import { LeftSidebar } from './left-sidebar';
import { TopStatusBar } from './top-status-bar';
import { FactoryOverview } from './factory-overview';
import { RightInsightsPanel } from './right-insights';
import { BottomTelemetry } from './bottom-telemetry';
import { useCriticalMode } from '@/lib/hooks/use-critical-mode';
import { generateIncidentChains } from '@/lib/mock-data';

interface DashboardLayoutProps {
  machines: Machine[];
  alerts: Alert[];
  insights: Insight[];
  telemetryHistory: TelemetryPoint[];
  isLoading: boolean;
}

export function DashboardLayout({
  machines,
  alerts,
  insights,
  telemetryHistory,
  isLoading,
}: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { criticalMachineId, relatedMachines } = useCriticalMode(machines);

  const incidentChains = useMemo(() => generateIncidentChains(alerts), [alerts]);

  if (isLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full h-screen bg-background">
      {/* Left Sidebar */}
      <LeftSidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Status Bar */}
        <TopStatusBar machines={machines} alerts={alerts} />

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden gap-0">
          {/* Center: Factory Overview */}
          <FactoryOverview 
            machines={machines}
            criticalMachineId={criticalMachineId}
            highlightedMachineIds={relatedMachines}
          />

          {/* Right: Insights Panel */}
          {!sidebarCollapsed && (
            <RightInsightsPanel 
              insights={insights} 
              machines={machines}
              alerts={alerts}
              incidentChains={incidentChains}
            />
          )}
        </div>

        {/* Bottom: Telemetry Charts */}
        <BottomTelemetry machines={machines} alerts={alerts} telemetryHistory={telemetryHistory} />
      </div>
    </div>
  );
}
