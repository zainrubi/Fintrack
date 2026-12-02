'use client';

import React, { useId, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepPagerItem {
  id: number;
  label: string;
  subtitle?: string;
  icon: React.ElementType;
}

interface StepPagerProps {
  steps: StepPagerItem[];
  initialStep?: number;
  activeStep?: number;
  onStepChange?: (index: number) => void;
  className?: string;
}

/**
 * Watermelon UI Step Pager
 * Source: https://ui.watermelon.sh/animated-components/step-pager
 */
export const StepPager: React.FC<StepPagerProps> = ({
  steps,
  initialStep = 0,
  activeStep,
  onStepChange,
  className,
}) => {
  const [internalIndex, setInternalIndex] = useState(initialStep);
  const instanceId = useId();
  const activeIndex = activeStep !== undefined ? activeStep : internalIndex;

  const setStep = (next: number) => {
    if (activeStep === undefined) {
      setInternalIndex(next);
    }
    onStepChange?.(next);
  };

  const nextStep = () => setStep((activeIndex + 1) % steps.length);
  const prevStep = () =>
    setStep((activeIndex - 1 + steps.length) % steps.length);

  const current = steps[activeIndex] ?? steps[0];

  return (
    <LayoutGroup id={`step-pager-${instanceId}`}>
      <div className={cn('flex flex-col items-center gap-3.5 select-none', className)}>
        <div className="text-center space-y-1">
          <div className="flex min-h-8 items-center justify-center">
            <AnimatedText
              text={current.label}
              className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900"
              delayStep={0.015}
            />
          </div>
          {current.subtitle && (
            <p className="text-xs font-medium text-[#047857]">
              {current.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous step"
            onClick={prevStep}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-900 active:scale-95 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <ChevronLeft size={20} strokeWidth={2.25} />
          </button>

          <div className="relative flex h-12 min-w-[140px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 shadow-2xs">
            {steps.map((step, index) => {
              const isActive = index === activeIndex;
              const Icon = step.icon;

              return (
                <button
                  type="button"
                  key={step.id}
                  aria-label={`Step ${index + 1}: ${step.label}`}
                  onClick={() => setStep(index)}
                  className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  {isActive && (
                    <motion.div
                      layoutId="step-pager-pill"
                      className="absolute inset-0 rounded-full bg-[#ECFDF5] border border-emerald-200"
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 28,
                      }}
                    />
                  )}

                  <span className="relative z-10 flex items-center justify-center">
                    {isActive ? (
                      <Icon size={16} className="text-[#047857]" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-slate-300" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next step"
            onClick={nextStep}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-900 active:scale-95 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <ChevronRight size={20} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </LayoutGroup>
  );
};

function AnimatedText({
  text,
  className,
  delayStep = 0.014,
}: {
  text: string;
  className?: string;
  delayStep?: number;
}) {
  const chars = text.split('');

  return (
    <span className={cn('inline-flex flex-wrap justify-center', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className="inline-flex flex-wrap justify-center">
          {chars.map((char, i) => (
            <motion.span
              key={`${text}-${i}`}
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{
                duration: 0.18,
                delay: Math.min(i * delayStep, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                display: 'inline-block',
                whiteSpace: char === ' ' ? 'pre' : undefined,
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
