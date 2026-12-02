'use client';

import React, { useState, type FC } from 'react';
import { motion, MotionConfig, type Transition } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import useMeasure from 'react-use-measure';
import { cn } from '@/lib/utils';

export interface AccordionItemData {
  id: number;
  title: string;
  icon: React.ReactNode;
  content: string;
}

interface AccordionItemProps {
  item: AccordionItemData;
  setOpenId: (id: number | null) => void;
  index: number;
  total: number;
  openIndex: number;
}

interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: number | null;
  className?: string;
}

const springTransition: Transition = {
  type: 'spring',
  stiffness: 480,
  damping: 40,
  mass: 1,
};

const AccordionItem: FC<AccordionItemProps> = ({
  item,
  setOpenId,
  index,
  total,
  openIndex,
}) => {
  const [ref, bounds] = useMeasure();
  const isOpen = index === openIndex;

  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isBeforeOpen = index === openIndex - 1;
  const isAfterOpen = index === openIndex + 1;
  const isAlone = (isAfterOpen && isLast) || (isBeforeOpen && isFirst);

  const BORDER_WIDTH = '1px';
  const borderTopWidth =
    isFirst || isAfterOpen || isOpen ? BORDER_WIDTH : '0px';
  const borderBottomWidth =
    isLast || isBeforeOpen || isOpen ? BORDER_WIDTH : '0px';

  let borderTopLeftRadius = 0;
  let borderTopRightRadius = 0;
  let borderBottomLeftRadius = 0;
  let borderBottomRightRadius = 0;

  if (isOpen || isAlone) {
    borderTopLeftRadius = 16;
    borderTopRightRadius = 16;
    borderBottomLeftRadius = 16;
    borderBottomRightRadius = 16;
  } else if (isBeforeOpen) {
    borderBottomLeftRadius = 16;
    borderBottomRightRadius = 16;
  } else if (isAfterOpen) {
    borderTopLeftRadius = 16;
    borderTopRightRadius = 16;
  } else if (isFirst) {
    borderTopLeftRadius = 16;
    borderTopRightRadius = 16;
  } else if (isLast) {
    borderBottomLeftRadius = 16;
    borderBottomRightRadius = 16;
  }

  return (
    <MotionConfig transition={springTransition}>
      <motion.li layout>
        <motion.div
          animate={{
            borderTopLeftRadius,
            borderTopRightRadius,
            borderBottomLeftRadius,
            borderBottomRightRadius,
          }}
          className={cn(
            'overflow-hidden border-solid will-change-transform transition-colors',
            isOpen
              ? 'border-emerald-200 bg-white shadow-sm'
              : 'border-slate-200 bg-slate-50/70 hover:bg-white',
          )}
          style={{
            borderTopWidth,
            borderBottomWidth,
            borderLeftWidth: BORDER_WIDTH,
            borderRightWidth: BORDER_WIDTH,
            borderStyle: 'solid',
            marginBlock: isOpen ? '8px' : '0px',
          }}
        >
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setOpenId(isOpen ? null : item.id)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700 sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                  isOpen
                    ? 'border-emerald-200 bg-[#ECFDF5] text-[#047857]'
                    : 'border-slate-200 bg-white text-slate-600',
                )}
              >
                {item.icon}
              </span>

              <span className="text-sm font-bold text-slate-900 sm:text-base">
                {item.title}
              </span>
            </div>

            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              className="shrink-0 text-slate-400"
            >
              <ChevronDown className="size-5" />
            </motion.div>
          </button>

          <motion.div
            initial={false}
            animate={{
              height: isOpen ? bounds.height : 0,
              opacity: isOpen ? 1 : 0,
            }}
            className="overflow-hidden will-change-transform"
          >
            <div ref={ref}>
              <div className="px-4 pb-4 pl-[3.75rem] text-sm leading-relaxed text-slate-600 sm:px-5 sm:pb-5 sm:pl-16">
                {item.content}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.li>
    </MotionConfig>
  );
};

/**
 * Watermelon UI Card Split Accordion
 * Source: https://ui.watermelon.sh/animated-components/card-split-accordian
 */
export const CardSplitAccordion: FC<AccordionProps> = ({
  items,
  defaultOpenId = items[0]?.id ?? null,
  className,
}) => {
  const [openId, setOpenId] = useState<number | null>(defaultOpenId);
  const openIndex = items.findIndex((item) => item.id === openId);

  return (
    <div className={cn('w-full', className)}>
      <ul className="w-full space-y-0">
        {items.map((item, index) => (
          <AccordionItem
            key={item.id}
            item={item}
            setOpenId={setOpenId}
            index={index}
            total={items.length}
            openIndex={openIndex}
          />
        ))}
      </ul>
    </div>
  );
};
