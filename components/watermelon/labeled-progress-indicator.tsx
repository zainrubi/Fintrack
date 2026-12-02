'use client';

import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useState, useEffect, type FC } from 'react';
import { cn } from '@/lib/utils';

export interface LabeledProgressIndicatorProps {
  labels: string[];
  progress?: string;
  intervalMs?: number;
  className?: string;
}

/**
 * Watermelon UI Labeled Progress Indicator (Emerald Savings Theme)
 * Source: https://ui.watermelon.sh/animated-components/labeled-progress-indicator
 */
export const LabeledProgressIndicator: FC<LabeledProgressIndicatorProps> = ({
  labels,
  progress = '66%',
  intervalMs = 2600,
  className,
}) => {
  const [labelIndex, setLabelIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || labels.length <= 1) return;
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % labels.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [labels.length, intervalMs, shouldReduceMotion]);

  return (
    <div className={cn('flex flex-col items-start gap-2.5 w-full', className)}>
      <div className="relative flex w-full items-center justify-between gap-2">
        <div className="relative h-5 flex-1 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={labelIndex}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="block truncate text-xs font-bold text-emerald-950"
            >
              {labels[labelIndex]}
            </motion.span>
          </AnimatePresence>
        </div>
        <span className="font-mono text-xs font-bold text-[#047857]">
          {progress}
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full border border-emerald-200/70 bg-emerald-100">
        <motion.div
          initial={false}
          animate={{ width: progress }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="relative h-full overflow-hidden rounded-full bg-linear-to-r from-[#047857] to-[#10B981]"
        >
          {!shouldReduceMotion && (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '200%' }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/30 to-transparent"
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};
