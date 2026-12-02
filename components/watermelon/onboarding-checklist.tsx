'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChecklistStep {
  id: number;
  title: string;
  isCompleted: boolean;
}

interface ChecklistProps {
  steps: ChecklistStep[];
  title?: string;
  defaultExpanded?: boolean;
  className?: string;
}

/**
 * Watermelon UI Onboarding Checklist (Interactive Monthly Routine Checklist)
 * Source: https://ui.watermelon.sh/animated-components/onboarding-checklist
 */
export const OnboardingChecklist: React.FC<ChecklistProps> = ({
  steps: initialSteps,
  title = 'Monthly Ledger Checklist',
  defaultExpanded = true,
  className,
}) => {
  const [steps, setSteps] = useState<ChecklistStep[]>(initialSteps);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const completedCount = steps.filter((s) => s.isCompleted).length;
  const totalSteps = steps.length;
  const springConfig = { type: 'spring', stiffness: 320, damping: 30 } as const;

  const toggleStep = (id: number) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isCompleted: !s.isCompleted } : s)),
    );
  };

  return (
    <motion.div
      layout
      transition={springConfig}
      className={cn(
        'w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-sm',
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full cursor-pointer items-center justify-between p-4 text-left select-none focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.div
            animate={{ rotate: isExpanded ? 0 : 180 }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600"
          >
            <ChevronUp size={16} />
          </motion.div>
          <span className="truncate pr-2 text-sm font-bold text-slate-900">
            {title}
          </span>
        </div>

        <div className="ml-1 flex shrink-0 items-center gap-2.5">
          <div className="flex gap-[3px]">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-3.5 w-[3px] rounded-full transition-colors duration-300',
                  i < (completedCount / Math.max(1, totalSteps)) * 12
                    ? 'bg-[#047857]'
                    : 'bg-slate-200',
                )}
              />
            ))}
          </div>

          <span className="min-w-8 text-right font-mono text-xs font-bold text-slate-600">
            {completedCount}/{totalSteps}
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={springConfig}
            className="overflow-hidden border-t border-slate-200/80 bg-white"
          >
            <div className="space-y-1 p-2.5">
              {steps.map((step) => (
                <button
                  type="button"
                  key={step.id}
                  onClick={() => toggleStep(step.id)}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {step.isCompleted ? (
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#047857] text-white shadow-2xs">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    ) : (
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-slate-300 text-[10px] font-bold text-slate-500">
                        {step.id}
                      </div>
                    )}
                    <span
                      className={cn(
                        'truncate text-xs sm:text-sm font-medium transition-colors',
                        step.isCompleted
                          ? 'text-slate-400 line-through'
                          : 'text-slate-800',
                      )}
                    >
                      {step.title}
                    </span>
                  </div>

                  {!step.isCompleted && (
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-slate-300 group-hover:text-[#047857]"
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
