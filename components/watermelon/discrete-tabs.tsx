'use client';

import { useId, useState, type FC, type ReactNode } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface DiscreteTabItem {
  id: string;
  icon: ReactNode;
  label: string;
  activeColor?: string;
}

interface DiscreteTabsProps {
  tabs: DiscreteTabItem[];
  onTabChange?: (tabId: string) => void;
  defaultTab?: string;
  activeTab?: string;
  className?: string;
}

/**
 * Watermelon UI Discrete Tabs
 * Source: https://ui.watermelon.sh/animated-components/discrete-tabs
 */
export const DiscreteTabs: FC<DiscreteTabsProps> = ({
  tabs,
  onTabChange,
  defaultTab,
  activeTab: controlledActiveTab,
  className,
}) => {
  const [internalActive, setInternalActive] = useState<string>(
    defaultTab || tabs[0]?.id || '',
  );
  const instanceId = useId();
  const activeTab =
    controlledActiveTab !== undefined ? controlledActiveTab : internalActive;

  const handleTabClick = (tabId: string) => {
    if (controlledActiveTab === undefined) {
      setInternalActive(tabId);
    }
    onTabChange?.(tabId);
  };

  return (
    <LayoutGroup id={`discrete-tabs-${instanceId}`}>
      <motion.div
        layout
        role="tablist"
        className={cn(
          'inline-flex flex-wrap items-center justify-center gap-2 py-2',
          className,
        )}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={tab.label}
              onClick={() => handleTabClick(tab.id)}
              className="relative focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-full"
            >
              <motion.div
                layout="position"
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 22,
                  mass: 0.9,
                }}
                className={cn(
                  'flex h-10 cursor-pointer items-center justify-center rounded-full border px-3 transition-colors duration-200',
                  isActive
                    ? 'border-emerald-300 bg-[#ECFDF5] shadow-2xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50',
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center transition-colors duration-200',
                    isActive
                      ? tab.activeColor || 'text-[#047857]'
                      : 'text-slate-600',
                  )}
                >
                  {tab.icon}
                </span>

                <motion.span
                  initial={false}
                  animate={{
                    width: isActive ? 'auto' : 0,
                    opacity: isActive ? 1 : 0,
                    marginLeft: isActive ? 7 : 0,
                  }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'relative overflow-hidden whitespace-nowrap text-xs font-semibold sm:text-sm',
                    isActive
                      ? tab.activeColor || 'text-[#047857]'
                      : 'text-slate-900',
                  )}
                >
                  {tab.label}
                </motion.span>
              </motion.div>
            </button>
          );
        })}
      </motion.div>
    </LayoutGroup>
  );
};
