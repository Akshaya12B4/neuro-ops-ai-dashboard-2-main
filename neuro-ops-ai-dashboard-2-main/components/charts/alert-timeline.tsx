import { Alert, Machine } from '@/lib/types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AlertTimelineProps {
  alerts: Alert[];
  machines: Machine[];
}

export function AlertTimeline({ alerts, machines }: AlertTimelineProps) {
  const getMachineName = (machineId: string) => {
    return machines.find((m) => m.id === machineId)?.name || 'Unknown';
  };

  const severityConfig = {
    healthy: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
    warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
    critical: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400' },
    maintenance: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  };

  const recentAlerts = alerts.slice(0, 8);

  return (
    <div className="glass border border-slate-700/30 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Event Timeline</h3>

      {recentAlerts.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">No recent events</div>
      ) : (
        <div className="space-y-3">
          {recentAlerts.map((alert, index) => {
            const config = severityConfig[alert.severity];
            const isLast = index === recentAlerts.length - 1;

            return (
              <div key={alert.id} className="relative">
                {/* Timeline line */}
                {!isLast && (
                  <div className="absolute left-6 top-12 w-0.5 h-6 bg-gradient-to-b from-slate-600/50 to-transparent" />
                )}

                {/* Timeline item */}
                <div className="flex gap-3">
                  {/* Icon */}
                  <div
                    className={`flex-shrink-0 w-12 h-12 rounded-lg border flex items-center justify-center ${
                      config.bg
                    } ${config.border}`}
                  >
                    {alert.resolved ? (
                      <CheckCircle2 className={`w-5 h-5 ${config.text}`} />
                    ) : (
                      <AlertCircle className={`w-5 h-5 ${config.text}`} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {getMachineName(alert.machineId)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                      </div>
                      {alert.resolved && (
                        <span className="text-xs text-emerald-400 font-medium whitespace-nowrap ml-2">
                          Resolved
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground/70 mt-2">
                      {new Date(alert.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
