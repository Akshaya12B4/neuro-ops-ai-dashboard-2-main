'use client';

import { MachineLifecycleState } from '@/lib/types';
import { TrendingDown, AlertTriangle, Zap, CheckCircle, Wrench, RotateCcw } from 'lucide-react';

interface LifecycleStateBadgeProps {
  state: MachineLifecycleState;
  className?: string;
  showLabel?: boolean;
}

const stateConfig: Record<MachineLifecycleState, {
  icon: React.ReactNode;
  label: string;
  color: string;
  bgColor: string;
  description: string;
}> = {
  healthy: {
    icon: <CheckCircle className="w-4 h-4" />,
    label: 'Healthy',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20 border-emerald-500/30',
    description: 'Operating within normal parameters',
  },
  degrading: {
    icon: <TrendingDown className="w-4 h-4" />,
    label: 'Degrading',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20 border-yellow-500/30',
    description: 'Performance declining, monitor closely',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    label: 'Warning',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20 border-amber-500/30',
    description: 'Abnormal conditions detected',
  },
  critical: {
    icon: <Zap className="w-4 h-4" />,
    label: 'Critical',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20 border-red-500/30',
    description: 'Immediate intervention required',
  },
  maintenance: {
    icon: <Wrench className="w-4 h-4" />,
    label: 'Maintenance',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20 border-blue-500/30',
    description: 'Scheduled maintenance in progress',
  },
  recovered: {
    icon: <RotateCcw className="w-4 h-4" />,
    label: 'Recovered',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/20 border-teal-500/30',
    description: 'Recently returned to normal operation',
  },
};

export function LifecycleStateBadge({
  state,
  className = '',
  showLabel = true,
}: LifecycleStateBadgeProps) {
  const config = stateConfig[state];

  return (
    <div
      title={config.description}
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border ${config.bgColor} ${className}`}
    >
      <div className={config.color}>{config.icon}</div>
      {showLabel && <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>}
    </div>
  );
}

interface LifecycleStateTimelineProps {
  history: Array<{ state: MachineLifecycleState; timestamp: Date }>;
}

export function LifecycleStateTimeline({ history }: LifecycleStateTimelineProps) {
  const recentStates = history.slice(-5).reverse(); // Last 5 state changes

  return (
    <div className="flex items-center gap-1">
      {recentStates.map((entry, index) => (
        <div
          key={index}
          className="group relative"
          title={`${stateConfig[entry.state].label} at ${entry.timestamp.toLocaleTimeString()}`}
        >
          <div className={`w-2.5 h-2.5 rounded-full ${stateConfig[entry.state].bgColor} border`} />
          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
            {stateConfig[entry.state].label}
          </div>
        </div>
      ))}
    </div>
  );
}
