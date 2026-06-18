'use client';

import { useState } from 'react';
import { useMachineTelemetry } from '@/lib/hooks/use-machine-telemetry';
import { useOperationalIntelligence } from '@/lib/hooks/use-operational-intelligence';
import { LeftSidebar } from '@/components/dashboard/left-sidebar';
import { OperationalIncidents } from '@/components/incidents/operational-incidents';
import { IncidentMetrics, TopRootCausesPanel } from '@/components/incidents/incident-metrics';
import { UIModeSelector } from '@/components/incidents/ui-mode-selector';

export default function IncidentsPage() {
  const { machines, alerts, isLoading } = useMachineTelemetry();
  const {
    incidents,
    metrics,
    uiMode,
    setUIMode,
    acknowledgeIncident,
    resolveIncident,
  } = useOperationalIntelligence(alerts, machines);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <LeftSidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">Operational Intelligence Center</h1>
            <p className="text-muted-foreground mt-2">
              AI-powered incident correlation and root cause analysis
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="glass border border-white/10 rounded-lg p-8 text-center">
              <div className="inline-block animate-spin">
                <div className="w-8 h-8 border-4 border-white/20 border-t-emerald-400 rounded-full" />
              </div>
              <p className="text-muted-foreground mt-4">Loading operational data...</p>
            </div>
          )}

          {!isLoading && (
            <>
              {/* UI Mode Selector */}
              <UIModeSelector currentMode={uiMode} onChange={setUIMode} />

              {/* Alert Fatigue Metrics */}
              <IncidentMetrics metrics={metrics} />

              {/* Top Root Causes */}
              <TopRootCausesPanel metrics={metrics} />

              {/* Operational Incidents */}
              <OperationalIncidents
                incidents={incidents}
                machines={machines}
                uiMode={uiMode}
                onAcknowledge={acknowledgeIncident}
                onResolve={resolveIncident}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
