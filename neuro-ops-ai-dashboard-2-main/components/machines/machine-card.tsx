import { motion } from 'framer-motion';
import { Machine } from '@/lib/types';
import { StatusBadge } from '../ui/status-badge';
import { LiveIndicator } from './live-indicator';
import { Thermometer, Gauge, Zap } from 'lucide-react';

interface MachineCardProps {
  machine: Machine;
  onClick?: () => void;
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

export function MachineCard({ machine, onClick, isHighlighted = false, isDimmed = false }: MachineCardProps) {
  const severityConfig = {
    healthy: {
      border: 'border-emerald-500/30',
      shadow: 'shadow-emerald-500/20',
      glow: 'hover:shadow-emerald-500/40',
    },
    warning: {
      border: 'border-amber-500/30',
      shadow: 'shadow-amber-500/20',
      glow: 'hover:shadow-amber-500/40',
    },
    critical: {
      border: 'border-red-500/50',
      shadow: 'shadow-red-500/30',
      glow: 'hover:shadow-red-500/50',
    },
    maintenance: {
      border: 'border-blue-500/30',
      shadow: 'shadow-blue-500/20',
      glow: 'hover:shadow-blue-500/40',
    },
  };

  const config = severityConfig[machine.severity];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: isDimmed ? 0.3 : 1, 
        y: 0,
        scale: isHighlighted ? 1.05 : 1
      }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={`glass border-2 p-6 rounded-lg cursor-pointer transition-all duration-300
        ${config.border} ${config.shadow} hover:${config.glow} group
        ${isHighlighted ? 'ring-2 ring-offset-2 ring-offset-background' : ''}
        ${isHighlighted && machine.severity === 'critical' ? 'ring-red-500' : ''}
        ${isHighlighted && machine.severity === 'warning' ? 'ring-yellow-500' : ''}
        ${isHighlighted && machine.severity === 'healthy' ? 'ring-emerald-500' : ''}
        ${isHighlighted && machine.severity === 'maintenance' ? 'ring-blue-500' : ''}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-1">{machine.name}</h3>
          <p className="text-xs text-muted-foreground">{machine.location}</p>
        </div>
        <StatusBadge severity={machine.severity} className="ml-2" />
      </div>

      {/* Health Score */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-muted-foreground">Health Score</span>
          <span className="text-sm font-semibold text-foreground">{Math.round(machine.healthScore)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${machine.healthScore}%` }}
            transition={{ duration: 0.5 }}
            className={`h-full rounded-full transition-colors ${
              machine.severity === 'critical'
                ? 'bg-red-500'
                : machine.severity === 'warning'
                ? 'bg-amber-500'
                : machine.severity === 'maintenance'
                ? 'bg-blue-500'
                : 'bg-emerald-500'
            }`}
          />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {/* Temperature */}
        <div className="bg-slate-800/30 rounded-md p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Thermometer className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-muted-foreground">Temp</span>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {Math.round(machine.temperature)}°C
          </p>
        </div>

        {/* Pressure */}
        <div className="bg-slate-800/30 rounded-md p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-xs text-muted-foreground">Press</span>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {Math.round(machine.pressure)} bar
          </p>
        </div>

        {/* RPM */}
        <div className="bg-slate-800/30 rounded-md p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-xs text-muted-foreground">RPM</span>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {Math.round(machine.rpm)}
          </p>
        </div>
      </div>

      {/* Live Indicator */}
      <div className="flex justify-between items-center pt-4 border-t border-slate-700/50">
        <LiveIndicator />
        <span className="text-xs text-muted-foreground">
          Uptime: {Math.floor(machine.uptime / 60)}h {machine.uptime % 60}m
        </span>
      </div>
    </motion.div>
  );
}
