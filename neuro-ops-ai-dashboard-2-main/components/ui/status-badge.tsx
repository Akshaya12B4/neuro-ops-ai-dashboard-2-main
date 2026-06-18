import { Severity } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  severity: Severity;
  label?: string;
  className?: string;
}

export function StatusBadge({ severity, label, className }: StatusBadgeProps) {
  const severityConfig = {
    healthy: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      dot: 'bg-emerald-500',
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      dot: 'bg-amber-500',
    },
    critical: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      text: 'text-red-400',
      dot: 'bg-red-500',
    },
    maintenance: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      text: 'text-blue-400',
      dot: 'bg-blue-500',
    },
  };

  const config = severityConfig[severity];
  const displayLabel = label || severity.charAt(0).toUpperCase() + severity.slice(1);

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium',
        config.bg,
        config.border,
        config.text,
        className
      )}
    >
      <div className={cn('w-2 h-2 rounded-full', config.dot)} />
      {displayLabel}
    </div>
  );
}
