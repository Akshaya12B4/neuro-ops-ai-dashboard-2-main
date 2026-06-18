import { Alert, Machine } from '@/lib/types';
import { LiveIndicator } from '../machines/live-indicator';
import { AlertCircle, BarChart3, Clock, AlertTriangle } from 'lucide-react';

interface TopStatusBarProps {
  machines: Machine[];
  alerts: Alert[];
}

export function TopStatusBar({ machines, alerts }: TopStatusBarProps) {
  const criticalMachines = machines.filter((m) => m.severity === 'critical');
  const criticalAlerts = alerts.filter((a) => a.severity === 'critical' && !a.resolved).length;
  const avgHealthScore = machines.length > 0
    ? Math.round(machines.reduce((sum, m) => sum + m.healthScore, 0) / machines.length)
    : 0;

  return (
    <div className="glass border-b border-slate-700/50 px-6 py-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Factory Status */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">System Status</p>
            <p className="text-sm font-semibold text-foreground">
              {machines.length} Machines Online
            </p>
          </div>
        </div>

        {/* Critical Machines (Digital Twin Status) */}
        {criticalMachines.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg border bg-red-500/10 border-red-500/30 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Critical Status</p>
              <p className="text-sm font-semibold text-red-400">
                {criticalMachines.length} Machine{criticalMachines.length > 1 ? 's' : ''} Critical
              </p>
            </div>
          </div>
        )}

        {/* Critical Alerts */}
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg border ${
              criticalAlerts > 0
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-emerald-500/10 border-emerald-500/30'
            }`}
          >
            <AlertCircle
              className={`w-5 h-5 ${criticalAlerts > 0 ? 'text-red-400' : 'text-emerald-400'}`}
            />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Active Alerts</p>
            <p className="text-sm font-semibold text-foreground">{criticalAlerts} Alert{criticalAlerts !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Health Score */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/30">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Avg Health</p>
            <p className="text-sm font-semibold text-foreground">{avgHealthScore}%</p>
          </div>
        </div>

        {/* Live Streaming */}
        <LiveIndicator label="STREAMING" />
      </div>
    </div>
  );
}
