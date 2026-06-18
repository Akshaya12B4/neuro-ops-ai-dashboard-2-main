'use client';

import { useState, useMemo } from 'react';
import { useMachineTelemetry } from '@/lib/hooks/use-machine-telemetry';
import { useOperationalIntelligence } from '@/lib/hooks/use-operational-intelligence';
import { AlertsHeader } from '@/components/alerts/alerts-header';
import { AlertsClassification } from '@/components/alerts/alerts-classification';
import { AlertsFilters } from '@/components/alerts/alerts-filters';
import { AlertsTimeline } from '@/components/alerts/alerts-timeline';
import { OperationalIncidents } from '@/components/incidents/operational-incidents';
import { IncidentMetrics } from '@/components/incidents/incident-metrics';
import { LeftSidebar } from '@/components/dashboard/left-sidebar';
import { Alert as AlertType } from '@/lib/types';

export default function AlertsPage() {
  const { machines, alerts, isLoading } = useMachineTelemetry();
  const { incidents, metrics } = useOperationalIntelligence(alerts, machines);
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'critical' | 'warning' | 'normal'>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'health'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<'incidents' | 'alerts'>('incidents');

  // Filter and classify alerts
  const classifiedAlerts = useMemo(() => {
    const machineMap = new Map(machines.map((m) => [m.id, m]));

    const filtered = alerts.filter((alert) => {
      const machine = machineMap.get(alert.machineId);
      if (!machine) return false;

      // Severity filter
      if (selectedSeverity !== 'all' && alert.severity !== selectedSeverity) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && alert.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          machine.name.toLowerCase().includes(query) ||
          alert.message.toLowerCase().includes(query) ||
          alert.category.toLowerCase().includes(query)
        );
      }

      return true;
    });

    // Classify into groups
    return {
      critical: filtered.filter((a) => a.severity === 'critical'),
      warning: filtered.filter((a) => a.severity === 'warning'),
      normal: filtered.filter((a) => a.severity === 'healthy'),
      all: filtered,
    };
  }, [alerts, machines, selectedSeverity, selectedCategory, searchQuery]);

  const getMachineName = (machineId: string) => {
    return machines.find((m) => m.id === machineId)?.name || 'Unknown';
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <LeftSidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <AlertsHeader
          totalAlerts={classifiedAlerts.all.length}
          criticalCount={classifiedAlerts.critical.length}
          warningCount={classifiedAlerts.warning.length}
          isLoading={isLoading}
        />

        {/* Filters */}
        <AlertsFilters
          selectedSeverity={selectedSeverity}
          onSeverityChange={setSelectedSeverity}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-muted-foreground">Loading alerts...</span>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* View Mode Toggle */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('incidents')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === 'incidents'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-white/5 text-muted-foreground border border-white/10 hover:border-emerald-500/30'
                    }`}
                  >
                    Operational Incidents ({incidents.length})
                  </button>
                  <button
                    onClick={() => setViewMode('alerts')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === 'alerts'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-white/5 text-muted-foreground border border-white/10 hover:border-emerald-500/30'
                    }`}
                  >
                    Raw Alerts ({classifiedAlerts.all.length})
                  </button>
                </div>

                {/* Incidents View */}
                {viewMode === 'incidents' && (
                  <div className="space-y-6">
                    <IncidentMetrics metrics={metrics} />
                    <OperationalIncidents
                      incidents={incidents}
                      machines={machines}
                      uiMode="operator"
                    />
                  </div>
                )}

                {/* Alerts View */}
                {viewMode === 'alerts' && (
                  <>
                    {classifiedAlerts.all.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="text-muted-foreground mb-2">No alerts found</div>
                        <div className="text-xs text-muted-foreground/50">
                          {searchQuery ? 'Try adjusting your search filters' : 'All systems operating normally'}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        {/* Classification View */}
                        <AlertsClassification
                          classifiedAlerts={classifiedAlerts}
                          getMachineName={getMachineName}
                          selectedSeverity={selectedSeverity}
                        />

                        {/* Timeline View */}
                        {classifiedAlerts.all.length > 0 && (
                          <div className="mt-12">
                            <h2 className="text-lg font-semibold text-foreground mb-6">Alert Timeline</h2>
                            <AlertsTimeline alerts={classifiedAlerts.all} getMachineName={getMachineName} />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
