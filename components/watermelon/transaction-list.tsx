'use client';

import { useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Transition,
} from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import useMeasure from 'react-use-measure';
import { cn } from '@/lib/utils';

export interface ManualExpenseEntry {
  id: string;
  icon: React.ReactNode;
  name: string;
  category: string;
  classification: 'Fixed' | 'Variable';
  amount: string;
  date: string;
  period: string;
  note: string;
}

const springConfig: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.45,
};

const opacityConfig: Transition = {
  duration: 0.25,
  ease: [0.19, 1, 0.22, 1],
};

/**
 * Watermelon UI Transaction List (Adapted for Fintrack Manual Expense Ledger)
 * Source: https://ui.watermelon.sh/animated-components/transaction-list
 */
export function TransactionList({
  entries,
  className,
}: {
  entries: ManualExpenseEntry[];
  className?: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const isList = open === null;
  const [ref, bounds] = useMeasure();

  const selected = entries.find((t) => t.id === open) ?? null;

  return (
    <MotionConfig transition={springConfig}>
      <motion.div
        className={cn(
          'w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/90 shadow-sm',
          className,
        )}
        animate={{ height: bounds.height > 0 ? bounds.height : 'auto' }}
      >
        <div className="p-3.5 sm:p-4" ref={ref}>
          <AnimatePresence mode="popLayout" initial={false}>
            {isList ? (
              <motion.div
                key="collapsed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={opacityConfig}
                className="flex w-full flex-col gap-2"
              >
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Expense Ledger (Demo)
                  </span>
                  <span className="text-[11px] font-medium text-[#047857]">
                    Click row to inspect
                  </span>
                </div>

                {entries.map((item) => (
                  <ExpenseRow
                    key={item.id}
                    data={item}
                    onClick={() => setOpen(item.id)}
                  />
                ))}

                <div className="flex items-center justify-center gap-1 pt-1 text-[11px] font-medium text-slate-500">
                  <span>Manual category &amp; Fixed/Variable tags</span>
                  <ArrowRight size={12} />
                </div>
              </motion.div>
            ) : (
              selected && (
                <motion.div
                  key={`expanded-${selected.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ExpenseRowExpanded
                    data={selected}
                    onClose={() => setOpen(null)}
                  />
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

function ExpenseRow({
  data,
  onClick,
}: {
  data: ManualExpenseEntry;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-left transition-colors hover:border-emerald-200 hover:bg-emerald-50/40 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
    >
      <motion.div
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-200/70"
        layoutId={`tx-icon-${data.id}`}
      >
        {data.icon}
      </motion.div>

      <div className="min-w-0 flex-1">
        <motion.p
          className="truncate text-xs font-semibold text-slate-900"
          layoutId={`tx-name-${data.id}`}
        >
          {data.name}
        </motion.p>
        <motion.p
          className="truncate text-[11px] text-slate-500"
          layoutId={`tx-category-${data.id}`}
        >
          {data.category} · {data.classification}
        </motion.p>
      </div>

      <motion.p
        className="shrink-0 font-mono text-xs font-bold text-rose-600"
        layoutId={`tx-amount-${data.id}`}
      >
        {data.amount}
      </motion.p>
    </button>
  );
}

function ExpenseRowExpanded({
  data,
  onClose,
}: {
  data: ManualExpenseEntry;
  onClose: () => void;
}) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <motion.div
          className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70"
          layoutId={`tx-icon-${data.id}`}
        >
          {data.icon}
        </motion.div>

        <button
          type="button"
          aria-label="Close expense detail"
          onClick={onClose}
          className="flex cursor-pointer items-center justify-center rounded-full bg-slate-100 p-1.5 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div>
          <motion.p
            className="text-sm font-bold text-slate-900"
            layoutId={`tx-name-${data.id}`}
          >
            {data.name}
          </motion.p>
          <motion.p
            className="text-xs text-slate-500"
            layoutId={`tx-category-${data.id}`}
          >
            {data.category} · {data.classification}
          </motion.p>
        </div>

        <motion.p
          className="font-mono text-sm font-bold text-rose-600"
          layoutId={`tx-amount-${data.id}`}
        >
          {data.amount}
        </motion.p>
      </div>

      <motion.div
        className="flex flex-col gap-1.5 border-t border-dashed border-slate-200 pt-2.5 text-xs text-slate-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ ...opacityConfig, delay: 0.05 }}
      >
        <div className="flex justify-between">
          <span className="text-slate-400">Financial Period</span>
          <span className="font-semibold text-slate-800">{data.period}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Recorded Date</span>
          <span className="font-medium text-slate-700">{data.date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Ledger Note</span>
          <span className="font-medium text-slate-700">{data.note}</span>
        </div>
      </motion.div>
    </div>
  );
}
