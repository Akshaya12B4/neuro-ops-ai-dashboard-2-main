'use client';

import { AlertTriangle, AlertCircle, TrendingDown } from 'lucide-react';

interface AlertsHeaderProps {
  totalAlerts: number;
  criticalCount: number;
  warningCount: number;
  isLoading: boolean;
}

export function AlertsHeader({
  totalAlerts,
  criticalCount,
  warningCount,
  isLoading,
}: AlertsHeaderProps) {
  return (
    <div className="glass border-b border-slate-700/50 px-6 py-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Alerts Center</h1>
          <p className="text-muted-foreground">
            Monitor and manage system alerts in real-time
          </p>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            STREAMING LIVE
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {/* Total Alerts */}
        <div className="glass border border-white/10 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Total Alerts
              </p>
              <p className="text-2xl font-bold text-foreground">{totalAlerts}</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <AlertCircle className="w-5 h-5 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className={`glass border rounded-lg p-4 ${
          criticalCount > 0
            ? 'border-red-500/30 bg-red-500/5'
            : 'border-white/10'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Critical
              </p>
              <p className={`text-2xl font-bold ${
                criticalCount > 0 ? 'text-red-400' : 'text-foreground'
              }`}>
                {criticalCount}
              </p>
            </div>
            <div className={`p-3 rounded-lg border ${
              criticalCount > 0
                ? 'bg-red-500/10 border-red-500/20'
                : 'bg-emerald-500/10 border-emerald-500/20'
            }`}>
              <AlertTriangle className={`w-5 h-5 ${
                criticalCount > 0 ? 'text-red-400' : 'text-emerald-400'
              }`} />
            </div>
          </div>
        </div>

        {/* Warning Alerts */}
        <div className={`glass border rounded-lg p-4 ${
          warningCount > 0
            ? 'border-yellow-500/30 bg-yellow-500/5'
            : 'border-white/10'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Warnings
              </p>
              <p className={`text-2xl font-bold ${
                warningCount > 0 ? 'text-yellow-400' : 'text-foreground'
              }`}>
                {warningCount}
              </p>
            </div>
            <div className={`p-3 rounded-lg border ${
              warningCount > 0
                ? 'bg-yellow-500/10 border-yellow-500/20'
                : 'bg-emerald-500/10 border-emerald-500/20'
            }`}>
              <TrendingDown className={`w-5 h-5 ${
                warningCount > 0 ? 'text-yellow-400' : 'text-emerald-400'
              }`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
