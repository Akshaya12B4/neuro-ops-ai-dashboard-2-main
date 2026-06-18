'use client';

import { AlertTriangle, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Alert } from '@/lib/types';
import { motion } from 'framer-motion';

interface AlertsClassificationProps {
  classifiedAlerts: {
    critical: Alert[];
    warning: Alert[];
    normal: Alert[];
    all: Alert[];
  };
  getMachineName: (machineId: string) => string;
  selectedSeverity: 'all' | 'critical' | 'warning' | 'normal';
}

function AlertCard({ alert, machineName }: { alert: Alert; machineName: string }) {
  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          icon: 'text-red-400',
          badge: 'bg-red-500/20 text-red-300',
          title: 'text-red-400',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/30',
          icon: 'text-yellow-400',
          badge: 'bg-yellow-500/20 text-yellow-300',
          title: 'text-yellow-400',
        };
      default:
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          icon: 'text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-300',
          title: 'text-emerald-400',
        };
    }
  };

  const styles = getSeverityStyles(alert.severity);
  const Icon =
    alert.severity === 'critical'
      ? AlertTriangle
      : alert.severity === 'warning'
        ? AlertCircle
        : CheckCircle;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`glass border rounded-lg p-4 ${styles.bg} ${styles.border}`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="pt-1">
          <Icon className={`w-5 h-5 ${styles.icon}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h3 className={`font-semibold text-foreground mb-1`}>{machineName}</h3>
              <p className="text-sm text-muted-foreground">{alert.message}</p>
            </div>
            <div className="flex-shrink-0 flex items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full border ${styles.badge}`}>
                {alert.category.charAt(0).toUpperCase() + alert.category.slice(1)}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-muted-foreground/70 pt-2 border-t border-white/5">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(alert.timestamp).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </div>
            {alert.resolved && (
              <span className="text-emerald-400 text-xs font-medium">RESOLVED</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function AlertsClassification({
  classifiedAlerts,
  getMachineName,
  selectedSeverity,
}: AlertsClassificationProps) {
  const sections = [
    {
      severity: 'critical' as const,
      label: 'Critical Alerts',
      alerts: classifiedAlerts.critical,
      icon: AlertTriangle,
      color: 'text-red-400',
      count: classifiedAlerts.critical.length,
    },
    {
      severity: 'warning' as const,
      label: 'Warning Alerts',
      alerts: classifiedAlerts.warning,
      icon: AlertCircle,
      color: 'text-yellow-400',
      count: classifiedAlerts.warning.length,
    },
    {
      severity: 'normal' as const,
      label: 'Normal Alerts',
      alerts: classifiedAlerts.normal,
      icon: CheckCircle,
      color: 'text-emerald-400',
      count: classifiedAlerts.normal.length,
    },
  ];

  const visibleSections =
    selectedSeverity === 'all'
      ? sections
      : sections.filter((s) => s.severity === selectedSeverity);

  return (
    <div className="space-y-8">
      {visibleSections.map((section) => (
        <div key={section.severity}>
          {/* Section Header */}
          <div className="flex items-center gap-3 mb-4">
            <section.icon className={`w-5 h-5 ${section.color}`} />
            <h2 className="text-lg font-semibold text-foreground">{section.label}</h2>
            <span className="ml-auto px-3 py-1 bg-white/10 border border-white/10 rounded-full text-xs font-medium text-muted-foreground">
              {section.count}
            </span>
          </div>

          {/* Alerts List */}
          {section.alerts.length === 0 ? (
            <div className="text-center py-8">
              <section.icon className={`w-8 h-8 ${section.color} mx-auto mb-2 opacity-30`} />
              <p className="text-muted-foreground text-sm">No {section.label.toLowerCase()}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {section.alerts
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    machineName={getMachineName(alert.machineId)}
                  />
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
