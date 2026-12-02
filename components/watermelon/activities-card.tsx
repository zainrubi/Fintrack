'use client';

import { useState, type FC, type ReactNode } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { ChevronUpIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActivityItemType {
  icon: ReactNode;
  title: string;
  desc: string;
  time: string;
}

export interface ActivitiesCardProps {
  headerIcon: ReactNode;
  title: string;
  subtitle: string;
  activities: ActivityItemType[];
  defaultOpen?: boolean;
  className?: string;
}

const ActivityItem: FC<ActivityItemType> = ({ icon, title, desc, time }) => {
  return (
    <motion.div
      layout
      initial={false}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-emerald-50/50 sm:gap-3.5 sm:px-5"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/70 bg-emerald-50/80 text-[#047857]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900 leading-tight">
          {title}
        </p>
        <p className="truncate text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>

      <span className="font-mono text-[11px] font-semibold whitespace-nowrap text-slate-600">
        {time}
      </span>
    </motion.div>
  );
};

/**
 * Watermelon UI Activities Card
 * Source: https://ui.watermelon.sh/animated-components/activities-card
 */
export const ActivitiesCard: FC<ActivitiesCardProps> = ({
  headerIcon,
  title,
  subtitle,
  activities,
  defaultOpen = true,
  className,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <MotionConfig transition={{ type: 'spring', bounce: 0, duration: 0.45 }}>
      <motion.div
        layout
        className={cn(
          'w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm',
          className,
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/60 sm:px-5 sm:py-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <motion.div
              animate={{ scale: open ? 0.94 : 1 }}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-[#ECFDF5] text-[#047857] shadow-2xs"
            >
              {headerIcon}
            </motion.div>

            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <p className="truncate text-sm sm:text-base font-bold tracking-tight text-slate-900">
                {title}
              </p>
              <p className="truncate text-xs text-slate-500 mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>

          <motion.div
            animate={{ rotate: open ? 0 : 180 }}
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          >
            <ChevronUpIcon className="size-4" />
          </motion.div>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-slate-100"
            >
              <div className="divide-y divide-slate-100 py-1">
                {activities.map((item, i) => (
                  <ActivityItem key={`${item.title}-${i}`} {...item} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
};
