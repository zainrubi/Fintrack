'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreakdownItem {
  label: string;
  amount: number;
  color: string;
}

export interface BudgetCardProps {
  month?: string;
  totalBudget?: number;
  spentAmount?: number;
  savingsAmount?: number;
  breakdown?: BreakdownItem[];
  onViewDetails?: () => void;
  onMonthChange?: (month: string) => void;
  className?: string;
}

const PERIOD_SNAPSHOTS: Record<
  string,
  {
    totalSalary: number;
    expenses: number;
    savings: number;
    breakdown: BreakdownItem[];
    entries: {
      id: number;
      date: string;
      name: string;
      category: string;
      kind: 'Fixed' | 'Variable' | 'Savings';
      amount: number;
    }[];
  }
> = {
  'October 2026': {
    totalSalary: 100000,
    expenses: 48500,
    savings: 25000,
    breakdown: [
      { label: 'Housing & Bills', amount: 32000, color: '#064E3B' },
      { label: 'Daily & Transport', amount: 16500, color: '#E11D48' },
      { label: 'Savings Reserve', amount: 25000, color: '#10B981' },
    ],
    entries: [
      { id: 1, date: 'Oct 02', name: 'Apartment Rent', category: 'Housing · Fixed', kind: 'Fixed', amount: 26000 },
      { id: 2, date: 'Oct 04', name: 'Emergency Reserve', category: 'Goal Contribution', kind: 'Savings', amount: 25000 },
      { id: 3, date: 'Oct 08', name: 'Electricity & Gas', category: 'Utilities · Fixed', kind: 'Fixed', amount: 6000 },
      { id: 4, date: 'Oct 14', name: 'Weekly Groceries', category: 'Groceries · Variable', kind: 'Variable', amount: 11500 },
      { id: 5, date: 'Oct 19', name: 'Fuel & Commute', category: 'Transport · Variable', kind: 'Variable', amount: 5000 },
    ],
  },
  'September 2026': {
    totalSalary: 100000,
    expenses: 52000,
    savings: 22000,
    breakdown: [
      { label: 'Housing & Bills', amount: 32000, color: '#064E3B' },
      { label: 'Daily & Transport', amount: 20000, color: '#E11D48' },
      { label: 'Savings Reserve', amount: 22000, color: '#10B981' },
    ],
    entries: [
      { id: 1, date: 'Sep 01', name: 'Apartment Rent', category: 'Housing · Fixed', kind: 'Fixed', amount: 26000 },
      { id: 2, date: 'Sep 05', name: 'Emergency Reserve', category: 'Goal Contribution', kind: 'Savings', amount: 22000 },
      { id: 3, date: 'Sep 11', name: 'Electricity & Water', category: 'Utilities · Fixed', kind: 'Fixed', amount: 6000 },
      { id: 4, date: 'Sep 17', name: 'Groceries & Market', category: 'Groceries · Variable', kind: 'Variable', amount: 14000 },
      { id: 5, date: 'Sep 22', name: 'Transport & Daily', category: 'Transport · Variable', kind: 'Variable', amount: 6000 },
    ],
  },
  'August 2026': {
    totalSalary: 95000,
    expenses: 51000,
    savings: 20000,
    breakdown: [
      { label: 'Housing & Bills', amount: 31000, color: '#064E3B' },
      { label: 'Daily & Transport', amount: 20000, color: '#E11D48' },
      { label: 'Savings Reserve', amount: 20000, color: '#10B981' },
    ],
    entries: [
      { id: 1, date: 'Aug 02', name: 'Apartment Rent', category: 'Housing · Fixed', kind: 'Fixed', amount: 26000 },
      { id: 2, date: 'Aug 04', name: 'Emergency Reserve', category: 'Goal Contribution', kind: 'Savings', amount: 20000 },
      { id: 3, date: 'Aug 09', name: 'Utilities', category: 'Utilities · Fixed', kind: 'Fixed', amount: 5000 },
      { id: 4, date: 'Aug 16', name: 'Household & Food', category: 'Groceries · Variable', kind: 'Variable', amount: 14500 },
      { id: 5, date: 'Aug 23', name: 'Fuel & Transit', category: 'Transport · Variable', kind: 'Variable', amount: 5500 },
    ],
  },
};

const MONTHS = Object.keys(PERIOD_SNAPSHOTS);

/**
 * Watermelon UI Budget Card (Adapted to Fintrack PKR Manual Salary Ledger)
 * Source: https://ui.watermelon.sh/animated-components/budget-card
 */
export const BudgetCard: React.FC<BudgetCardProps> = ({
  month: initialMonth = 'October 2026',
  totalBudget,
  spentAmount,
  savingsAmount,
  breakdown,
  onViewDetails,
  onMonthChange,
  className,
}) => {
  const [selectedMonth, setSelectedMonth] = useState(
    PERIOD_SNAPSHOTS[initialMonth] ? initialMonth : 'October 2026',
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const snapshot = PERIOD_SNAPSHOTS[selectedMonth];
  const salaryTotal = totalBudget ?? snapshot.totalSalary;
  const actualExpenses = spentAmount ?? snapshot.expenses;
  const actualSavings = savingsAmount ?? snapshot.savings;
  const activeBreakdown = breakdown ?? snapshot.breakdown;
  const totalOutflows = actualExpenses + actualSavings;
  const allocatedPercentage = Math.min(
    100,
    Math.round((totalOutflows / salaryTotal) * 100),
  );
  const remainingAmount = salaryTotal - totalOutflows;

  const smoothTransition = { duration: 0.65, ease: [0.19, 1, 0.22, 1] } as const;
  const cornerClass = 'absolute w-4 h-4 border-[#047857]/35';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMonthSelect = (m: string) => {
    setSelectedMonth(m);
    setIsDropdownOpen(false);
    onMonthChange?.(m);
  };

  return (
    <div className={cn('relative mx-auto w-full max-w-lg', className)}>
      <div className="relative">
        <div
          aria-hidden="true"
          className={`${cornerClass} top-0 left-0 z-10 border-t-2 border-l-2 rounded-tl-xl`}
        />
        <div
          aria-hidden="true"
          className={`${cornerClass} top-0 right-0 z-10 border-t-2 border-r-2 rounded-tr-xl`}
        />
        <div
          aria-hidden="true"
          className={`${cornerClass} bottom-0 left-0 z-10 border-b-2 border-l-2 rounded-bl-xl`}
        />
        <div
          aria-hidden="true"
          className={`${cornerClass} right-0 bottom-0 z-10 border-r-2 border-b-2 rounded-br-xl`}
        />

        <div className="relative w-full overflow-visible rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-lg shadow-slate-900/5">
          <div className="p-5 pb-4 sm:p-7">
            <div className="mb-1.5 flex items-start justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                Recorded Salary · Demo
              </p>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-expanded={isDropdownOpen}
                  aria-label="Select demo financial period"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  <span>{selectedMonth}</span>
                  <motion.span
                    animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                    className="inline-flex"
                  >
                    <ChevronDown size={14} className="text-slate-500" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 4, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full right-0 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                    >
                      <div className="py-1">
                        {MONTHS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => handleMonthSelect(m)}
                            className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                              selectedMonth === m
                                ? 'bg-emerald-50 font-semibold text-[#047857]'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>{m}</span>
                            {selectedMonth === m && (
                              <Check size={13} className="text-[#047857]" />
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <h3 className="mb-5 font-mono text-3xl font-extrabold leading-none tracking-tight text-slate-900 sm:text-4xl">
              PKR {salaryTotal.toLocaleString()}
            </h3>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  Actual Expenses + Actual Savings
                </span>
                <span className="font-mono font-semibold text-slate-700">
                  {allocatedPercentage}% used
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={false}
                  animate={{ width: `${allocatedPercentage}%` }}
                  transition={smoothTransition}
                  className="h-full rounded-full bg-linear-to-r from-[#10B981] to-[#047857]"
                />
              </div>

              <div className="flex items-end justify-between pt-2">
                <div className="space-y-0.5">
                  <span className="block text-[11px] font-medium text-slate-500">
                    Expenses + Savings
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-800 sm:text-base">
                    PKR {totalOutflows.toLocaleString()}
                  </span>
                </div>
                <div className="space-y-0.5 text-right">
                  <span className="block text-[11px] font-medium text-[#047857]">
                    Remaining (Estimate)
                  </span>
                  <span className="font-mono text-sm font-bold text-[#047857] sm:text-base">
                    PKR {remainingAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-slate-100" />

          <div className="space-y-5 p-5 pt-5 sm:p-7 sm:pt-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Monthly Breakdown
              </p>
              <div className="flex h-2 gap-1.5 overflow-hidden rounded-full">
                {activeBreakdown.map((item, idx) => (
                  <motion.div
                    key={`${selectedMonth}-${item.label}-${idx}`}
                    initial={false}
                    animate={{ scaleX: 1 }}
                    transition={smoothTransition}
                    className="h-full origin-left rounded-full"
                    style={{ flex: item.amount, background: item.color }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {activeBreakdown.map((item, idx) => (
                  <div className="flex flex-col gap-0.5" key={idx}>
                    <p className="truncate text-[11px] font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="font-mono text-xs font-bold text-slate-900 sm:text-sm">
                      PKR {item.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsDetailsOpen(true);
                onViewDetails?.();
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-[#047857] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              Inspect {selectedMonth} Ledger
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isDetailsOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedMonth} ledger details`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailsOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: 16, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    {selectedMonth} Ledger Snapshot
                  </h4>
                  <p className="text-xs text-slate-500">
                    Illustrative manual entries (no bank links)
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setIsDetailsOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Recorded Salary
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-slate-900">
                      PKR {salaryTotal.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5]/70 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#047857]">
                      Remaining (Est.)
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-[#047857]">
                      PKR {remainingAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Recorded Manual Entries
                  </h5>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                    {snapshot.entries.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {t.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {t.category} · {t.date}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'shrink-0 font-mono text-xs font-bold',
                            t.kind === 'Savings'
                              ? 'text-[#047857]'
                              : 'text-rose-600',
                          )}
                        >
                          PKR {t.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="w-full rounded-xl bg-[#047857] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#064E3B]"
                >
                  Close Snapshot
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
