'use client';

import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import React, { useRef, useState } from 'react';

export type StepIndicatorIcon = React.ComponentType<{
  size?: number;
  className?: string;
}>;

export type StepIndicatorItem = {
  id: string;
  label: string;
  icon: StepIndicatorIcon;
};

interface StepIndicatorProps {
  steps: StepIndicatorItem[];
  tooltipDelay?: number;
  activeStep?: number;
  onStepChange?: (index: number) => void;
  className?: string;
}

/**
 * Watermelon UI Step Indicator
 * Source: https://ui.watermelon.sh/animated-components/step-indicator
 */
export const StepIndicator = ({
  steps,
  tooltipDelay = 0,
  activeStep,
  onStepChange,
  className,
}: StepIndicatorProps) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [coords, setCoords] = useState({ clipPath: '', translateX: 0 });

  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isEntering, setIsEntering] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const calculatePosition = (index: number) => {
    const activeLabel = measureRefs.current[index];
    const activeButton = buttonRefs.current[index];

    if (!activeLabel || !activeButton) return null;

    const labelLeft = activeLabel.offsetLeft;
    const labelWidth = activeLabel.offsetWidth;
    const labelCenter = labelLeft + labelWidth / 2;

    const buttonLeft = activeButton.offsetLeft;
    const buttonWidth = activeButton.offsetWidth;
    const buttonCenter = buttonLeft + buttonWidth / 2;

    const totalWidth = measureRefs.current.reduce(
      (acc, el) => acc + (el?.offsetWidth || 0),
      0,
    );

    if (totalWidth === 0) return null;

    const cLeft = (labelLeft / totalWidth) * 100;
    const cRight = 100 - ((labelLeft + labelWidth) / totalWidth) * 100;

    return {
      clipPath: `inset(0 ${cRight}% 0 ${cLeft}% round 9999px)`,
      translateX: buttonCenter - labelCenter,
    };
  };

  const handleShow = (index: number) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const performUpdate = () => {
      const newCoords = calculatePosition(index);
      if (newCoords) {
        setCoords(newCoords);
        setHoverIndex(index);
      }
    };

    if (hoverIndex === null) {
      setIsEntering(true);
      if (tooltipDelay > 0) {
        timeoutRef.current = setTimeout(performUpdate, tooltipDelay);
      } else {
        performUpdate();
      }
    } else {
      setIsEntering(false);
      performUpdate();
    }
  };

  const handleHide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoverIndex(null);
    setCoords({ clipPath: '', translateX: 0 });
    setIsEntering(true);
  };

  return (
    <div
      className={cn(
        'relative flex w-full items-center justify-center pt-12 pb-3',
        className,
      )}
    >
      <div className="w-full max-w-md">
        <div
          className="relative flex h-3 w-full items-center gap-2.5 px-1"
          onMouseLeave={handleHide}
        >
          <AnimatePresence>
            {hoverIndex !== null && coords.clipPath !== '' && (
              <motion.div
                className="pointer-events-none absolute bottom-6 left-0 z-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <motion.div
                  className="flex rounded-full bg-[#064E3B] shadow-md"
                  animate={{
                    clipPath: coords.clipPath,
                    x: coords.translateX,
                  }}
                  transition={{
                    type: 'spring',
                    bounce: 0,
                    duration: isEntering ? 0 : 0.35,
                  }}
                  onUpdate={() => {
                    if (isEntering) setIsEntering(false);
                  }}
                >
                  <div className="inline-flex items-center justify-center">
                    {steps.map((step, index) => (
                      <motion.div
                        key={`real-${step.id}`}
                        animate={{
                          opacity: hoverIndex === index ? 1 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center justify-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-white"
                      >
                        <step.icon className="size-3.5" />
                        <span className="text-xs font-semibold">
                          {step.label}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {steps.map((step, index) => {
            const isHighlighted =
              hoverIndex === index ||
              (hoverIndex === null && activeStep === index);
            return (
              <button
                key={step.id}
                type="button"
                aria-label={step.label}
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                onMouseEnter={() => handleShow(index)}
                onFocus={() => handleShow(index)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    handleHide();
                  }
                }}
                onClick={() => onStepChange?.(index)}
                className="group relative h-3 flex-1 cursor-pointer outline-none"
              >
                <div
                  className={cn(
                    'absolute inset-0 rounded-full bg-slate-200 transition-colors duration-250',
                    'group-focus-visible:ring-2 group-focus-visible:ring-[#047857] group-focus-visible:ring-offset-2',
                    isHighlighted && 'bg-[#047857]',
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Offscreen Measurement Container */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 flex h-0 overflow-hidden whitespace-nowrap opacity-0"
        aria-hidden="true"
      >
        {steps.map((step, index) => (
          <div
            key={`measure-${step.id}`}
            ref={(el) => {
              measureRefs.current[index] = el;
            }}
            className="flex items-center justify-center gap-1.5 px-3.5 py-1.5"
          >
            <step.icon className="size-3.5" />
            <span className="text-xs font-semibold">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
