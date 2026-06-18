'use client';

import { UIMode } from '@/lib/types';
import { Users, Wrench, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface UIModeOption {
  mode: UIMode;
  icon: React.ReactNode;
  label: string;
  description: string;
}

const modes: UIModeOption[] = [
  {
    mode: 'operator',
    icon: <Users className="w-5 h-5" />,
    label: 'Operator Mode',
    description: 'Simple, actionable interface for immediate response',
  },
  {
    mode: 'engineer',
    icon: <Wrench className="w-5 h-5" />,
    label: 'Engineer Mode',
    description: 'Detailed telemetry and diagnostic information',
  },
  {
    mode: 'executive',
    icon: <TrendingUp className="w-5 h-5" />,
    label: 'Executive Mode',
    description: 'Business impact and operational risk overview',
  },
];

interface UIModeSelector {
  currentMode: UIMode;
  onChange: (mode: UIMode) => void;
}

export function UIModeSelector({ currentMode, onChange }: UIModeSelector) {
  return (
    <div className="glass border border-white/10 rounded-lg p-4 mb-6">
      <p className="text-sm font-semibold text-muted-foreground mb-3 uppercase">Interface Mode</p>
      <div className="grid grid-cols-3 gap-3">
        {modes.map((mode) => (
          <motion.button
            key={mode.mode}
            onClick={() => onChange(mode.mode)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-3 rounded-lg border transition-all duration-200 ${
              currentMode === mode.mode
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:border-emerald-500/30'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {mode.icon}
              <span className="text-sm font-semibold">{mode.label}</span>
            </div>
            <p className="text-xs text-muted-foreground text-left">{mode.description}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
