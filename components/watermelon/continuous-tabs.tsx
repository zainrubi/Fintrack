'use client';

import { useId, useState, type FC } from 'react';
import Link from 'next/link';
import { LayoutGroup, motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface ContinuousTabItem {
  id: string;
  label: string;
  href?: string;
}

export interface ContinuousTabsProps {
  tabs?: ContinuousTabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  tone?: 'emerald' | 'slate';
  className?: string;
}

const DEFAULT_TABS: ContinuousTabItem[] = [
  { id: '3m', label: 'Last 3M' },
  { id: '6m', label: 'Last 6M' },
  { id: '12m', label: '12M' },
  { id: 'all', label: 'All Time' },
];

/**
 * Watermelon UI Continuous Tabs
 * Source: https://ui.watermelon.sh/animated-components/continuous-tabs
 */
export const ContinuousTabs: FC<ContinuousTabsProps> = ({
  tabs = DEFAULT_TABS,
  activeId,
  defaultActiveId = tabs[0]?.id ?? '',
  onChange,
  ariaLabel = 'Section tabs',
  size = 'md',
  tone = 'emerald',
  className,
}) => {
  const [internalActive, setInternalActive] = useState<string>(defaultActiveId);
  const instanceId = useId();
  const active = activeId !== undefined ? activeId : internalActive;

  const handleChange = (id: string) => {
    if (activeId === undefined) {
      setInternalActive(id);
    }
    onChange?.(id);
  };

  const pillClasses =
    tone === 'emerald'
      ? 'bg-[#047857] text-white shadow-xs'
      : 'bg-slate-900 text-white shadow-xs';

  const padClasses =
    size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-sm';

  return (
    <LayoutGroup id={`continuous-tabs-${instanceId}`}>
      <nav
        aria-label={ariaLabel}
        className={cn(
          'relative inline-flex flex-wrap items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]',
          className,
        )}
      >
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          const sharedClassName = cn(
            'relative rounded-full font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-emerald-700',
            padClasses,
          );

          const inner = (
            <>
              {isActive && (
                <motion.div
                  layoutId="continuous-active-pill"
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 32,
                    mass: 0.9,
                  }}
                  className={cn('absolute inset-0 rounded-full', pillClasses)}
                />
              )}
              <span
                className={cn(
                  'relative z-10 whitespace-nowrap transition-colors duration-200',
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                {tab.label}
              </span>
            </>
          );

          if (tab.href) {
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleChange(tab.id)}
                className={sharedClassName}
              >
                {inner}
              </Link>
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleChange(tab.id)}
              className={sharedClassName}
            >
              {inner}
            </button>
          );
        })}
      </nav>
    </LayoutGroup>
  );
};
