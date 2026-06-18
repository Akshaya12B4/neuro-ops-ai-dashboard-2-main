'use client';

import { Alert } from '@/lib/types';

interface AlertsTimelineProps {
  alerts: Alert[];
  getMachineName: (machineId: string) => string;
}

export function AlertsTimeline({ alerts, getMachineName }: AlertsTimelineProps) {
  // Sort alerts by timestamp (newest first)
  const sortedAlerts = [...alerts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Group alerts by time period
  const now = new Date();
  const timeGroups = {
    'Last 5 minutes': [] as Alert[],
    'Last 30 minutes': [] as Alert[],
    'Last hour': [] as Alert[],
    'Last 24 hours': [] as Alert[],
    'Older': [] as Alert[],
  };

  sortedAlerts.forEach((alert) => {
    const timeDiff = now.getTime() - new Date(alert.timestamp).getTime();
    const minutes = timeDiff / (1000 * 60);
    const hours = minutes / 60;
    const days = hours / 24;

    if (minutes <= 5) {
      timeGroups['Last 5 minutes'].push(alert);
    } else if (minutes <= 30) {
      timeGroups['Last 30 minutes'].push(alert);
    } else if (hours <= 1) {
      timeGroups['Last hour'].push(alert);
    } else if (days <= 1) {
      timeGroups['Last 24 hours'].push(alert);
    } else {
      timeGroups['Older'].push(alert);
    }
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      default:
        return 'bg-emerald-500';
    }
  };

  return (
    <div className="space-y-6">
      {Object.entries(timeGroups).map(([period, groupAlerts]) => {
        if (groupAlerts.length === 0) return null;

        return (
          <div key={period}>
            {/* Period Label */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                {period}
              </span>
              <div className="flex-1 h-px bg-gradient-to-r from-white/10 to-transparent" />
              <span className="text-xs bg-white/10 border border-white/10 rounded-full px-2.5 py-1 text-muted-foreground">
                {groupAlerts.length}
              </span>
            </div>

            {/* Timeline */}
            <div className="space-y-3">
              {groupAlerts.map((alert, index) => (
                <div key={alert.id} className="flex gap-4">
                  {/* Timeline Dot and Line */}
                  <div className="relative flex flex-col items-center">
                    {/* Dot */}
                    <div
                      className={`w-3 h-3 rounded-full mt-1.5 ${getSeverityColor(alert.severity)} relative z-10`}
                    />
                    {/* Line to next item */}
                    {index < groupAlerts.length - 1 && (
                      <div className="w-0.5 h-12 bg-gradient-to-b from-white/20 to-transparent mt-1" />
                    )}
                  </div>

                  {/* Alert Content */}
                  <div className="flex-1 pb-4">
                    <div className="glass border border-white/10 rounded-lg p-3">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {getMachineName(alert.machineId)}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <div className={`text-xs px-2 py-1 rounded border w-fit ${
                            alert.severity === 'critical'
                              ? 'bg-red-500/20 border-red-500/30 text-red-300'
                              : alert.severity === 'warning'
                                ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300'
                                : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                          }`}>
                            {alert.severity.toUpperCase()}
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground/60 pt-2 border-t border-white/5">
                        <span>{alert.category}</span>
                        <span>
                          {new Date(alert.timestamp).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
