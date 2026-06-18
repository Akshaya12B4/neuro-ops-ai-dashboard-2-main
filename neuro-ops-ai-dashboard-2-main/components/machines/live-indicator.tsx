import { motion } from 'framer-motion';

interface LiveIndicatorProps {
  label?: string;
  className?: string;
}

export function LiveIndicator({ label = 'LIVE', className }: LiveIndicatorProps) {
  return (
    <div className={`inline-flex items-center gap-2 ${className || ''}`}>
      <motion.div
        className="w-2.5 h-2.5 rounded-full bg-emerald-500"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [1, 0.6, 1],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <span className="text-xs font-semibold text-emerald-400 tracking-wider">{label}</span>
    </div>
  );
}
