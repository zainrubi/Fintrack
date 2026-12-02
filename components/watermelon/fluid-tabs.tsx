'use client';

import { useId, useState, type ReactNode, type FC } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { PieChart, Inbox, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FluidTabItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface FluidTabsProps {
  tabs?: FluidTabItem[];
  activeId?: string;
  defaultActive?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: FluidTabItem[] = [
  { id: 'salary', label: 'Salary', icon: <Landmark size={16} /> },
  { id: 'budget', label: 'Budget Plan', icon: <PieChart size={16} /> },
  { id: 'actuals', label: 'Actuals', icon: <Inbox size={16} /> },
];

/**
 * Watermelon UI Fluid Tabs
 * Source: https://ui.watermelon.sh/animated-components/fluid-tabs
 */
export const FluidTabs: FC<FluidTabsProps> = ({
  tabs = DEFAULT_TABS,
  activeId,
  defaultActive = tabs[0]?.id ?? '',
  onChange,
  className,
}) => {
  const [internalActive, setInternalActive] = useState<string>(defaultActive);
  const instanceId = useId();
  const active = activeId !== undefined ? activeId : internalActive;

  const handleChange = (id: string) => {
    if (activeId === undefined) {
      setInternalActive(id);
    }
    onChange?.(id);
  };

  return (
    <LayoutGroup id={`fluid-tabs-${instanceId}`}>
      <div
        role="tablist"
        className={cn(
          'relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/90 p-1',
          className,
        )}
      >
        {tabs.map((tab) => {
          const isActive = active === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleChange(tab.id)}
              className="group relative rounded-full px-3.5 py-2 outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 sm:px-4"
            >
              {isActive && (
                <motion.div
                  layoutId="fluid-active-pill"
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 28,
                    mass: 0.85,
                  }}
                  className="absolute inset-0 rounded-full border border-emerald-200/70 bg-white shadow-xs"
                />
              )}

              <div
                className={cn(
                  'relative z-10 flex items-center gap-2 transition-colors duration-200',
                  isActive
                    ? 'font-bold text-[#047857]'
                    : 'font-semibold text-slate-600 group-hover:text-slate-900',
                )}
              >
                <motion.span
                  animate={{ scale: isActive ? 1.05 : 1 }}
                  transition={{
                    scale: { type: 'spring', stiffness: 320, damping: 18 },
                  }}
                  className="flex shrink-0 items-center justify-center"
                >
                  {tab.icon}
                </motion.span>
                <span className="whitespace-nowrap text-xs tracking-tight sm:text-sm">
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
};
