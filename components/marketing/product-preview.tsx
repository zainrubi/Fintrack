import React from 'react';
import { Badge } from '@/components/ui/badge';
import { HeroPreviewEntrance } from './motion-primitives';

/**
 * Subtle human-crafted handwritten annotation with a delicate curved pointer.
 */
export function HandwrittenNote({
  text,
  direction = 'down-right',
  className = '',
}: {
  text: string;
  direction?: 'down-right' | 'down-left' | 'up-left';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-center gap-1.5 text-[#047857] select-none ${className}`}
    >
      {direction === 'down-left' && (
        <svg
          width="28"
          height="22"
          viewBox="0 0 28 22"
          fill="none"
          className="shrink-0 text-emerald-700/80"
        >
          <path
            d="M26 3C18 3 10 8 6 18"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M3 13L5.8 19L11.5 16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <span
        className="text-lg sm:text-xl leading-none font-medium tracking-wide"
        style={{ fontFamily: 'var(--font-handwriting)' }}
      >
        {text}
      </span>

      {direction === 'down-right' && (
        <svg
          width="28"
          height="22"
          viewBox="0 0 28 22"
          fill="none"
          className="shrink-0 text-emerald-700/80"
        >
          <path
            d="M2 3C10 3 18 8 22 18"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M25 13L22.2 19L16.5 16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {direction === 'up-left' && (
        <svg
          width="28"
          height="22"
          viewBox="0 0 28 22"
          fill="none"
          className="shrink-0 text-emerald-700/80"
        >
          <path
            d="M26 19C17 19 10 13 6 4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M2.5 9L5.8 3.2L11 6.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

/**
 * Polished Hero Dashboard Preview displaying illustrative demo figures.
 * Adheres strictly to Fintrack terminology:
 * - Recorded Salary: PKR 100,000
 * - Actual Expenses: PKR 48,500
 * - Actual Savings: PKR 25,000
 * - Recorded Salary Remaining (Estimate): PKR 26,500
 */
export function HeroDashboardPreview() {
  const categoryBreakdown = [
    { label: 'Housing & Utilities', amount: 'PKR 32,000', percent: 66, tone: 'bg-slate-800' },
    { label: 'Groceries & Dining', amount: 'PKR 11,500', percent: 24, tone: 'bg-rose-500' },
    { label: 'Transport & Daily', amount: 'PKR 5,000', percent: 10, tone: 'bg-slate-400' },
  ];

  return (
    <HeroPreviewEntrance className="relative">
      {/* Subtle handwritten note above preview on large screens */}
      <div className="hidden sm:flex justify-end pr-6 pb-2">
        <HandwrittenNote
          text="Your selected month stays in focus"
          direction="down-left"
        />
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 overflow-hidden">
        {/* Top Mock Window Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="ml-2 text-xs font-semibold text-slate-600">
              Dashboard Preview
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="neutral" size="sm">
              Illustrative Demo Data
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Financial Period: October 2026
            </span>
          </div>
        </div>

        {/* Workspace Preview Content */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* 4-Metric KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Recorded Salary */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Recorded Salary
              </div>
              <div className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                PKR 100,000
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Primary monthly record · Editable
              </div>
            </div>

            {/* 2. Recorded Salary Remaining (Estimate) */}
            <div className="rounded-xl border border-emerald-200/80 bg-[#ECFDF5]/60 p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Recorded Salary Remaining (Estimate)
              </div>
              <div className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#047857] tracking-tight">
                PKR 26,500
              </div>
              <div className="mt-1 text-[11px] text-emerald-800/80">
                Salary − Actual Expenses − Actual Savings
              </div>
            </div>

            {/* 3. Actual Expenses */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Actual Expenses
                </span>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                  48.5% of salary
                </span>
              </div>
              <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-rose-600 tracking-tight">
                PKR 48,500
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Fixed: PKR 32,000 · Variable: PKR 16,500
              </div>
            </div>

            {/* 4. Actual Savings */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Actual Savings
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Non-expense
                </span>
              </div>
              <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-[#047857] tracking-tight">
                PKR 25,000
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                25.0% savings rate · Emergency Reserve
              </div>
            </div>
          </div>

          {/* Allocation & Outflow Distribution Visualization */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">
                Monthly Salary Distribution (Demo)
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                PKR 100,000 Total
              </span>
            </div>

            {/* Stacked Proportional Bar */}
            <div className="h-3 w-full rounded-full bg-slate-200/80 overflow-hidden flex">
              <div
                style={{ width: '48.5%' }}
                className="bg-rose-500 h-full"
                title="Actual Expenses: 48.5%"
              />
              <div
                style={{ width: '25%' }}
                className="bg-[#047857] h-full"
                title="Actual Savings: 25.0%"
              />
              <div
                style={{ width: '26.5%' }}
                className="bg-emerald-200 h-full"
                title="Remaining Estimate: 26.5%"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Actual Expenses (48.5%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#047857]" />
                Actual Savings (25.0%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Remaining Estimate (26.5%)
              </span>
            </div>

            {/* Top Outflow Categories */}
            <div className="pt-2 border-t border-slate-200/70 space-y-2">
              {categoryBreakdown.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {item.amount}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className={`h-full rounded-full ${item.tone}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle handwritten note below */}
      <div className="hidden sm:flex justify-start pl-4 pt-2">
        <HandwrittenNote
          text="Savings build goals without inflating expenses"
          direction="up-left"
        />
      </div>
    </HeroPreviewEntrance>
  );
}

/**
 * Interactive-looking static preview of Zero-Based Budgeting with the canonical PKR 100,000 demo.
 */
export function ZbbPlanPreview() {
  const envelopes = [
    { name: 'Housing & Utilities', category: 'Planned Expenses', amount: 'PKR 32,000', share: 32 },
    { name: 'Groceries & Transport', category: 'Planned Expenses', amount: 'PKR 23,000', share: 23 },
    { name: 'Emergency Reserve Goal', category: 'Planned Savings', amount: 'PKR 25,000', share: 25 },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
        <div>
          <div className="text-xs font-bold text-slate-900">
            Zero-Based Budget Plan
          </div>
          <div className="text-[11px] text-slate-500">
            Illustrative Demo · October 2026
          </div>
        </div>
        <Badge variant="budget" size="sm">
          Forward-Looking Plan
        </Badge>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Summary Grid matching exact prompt example */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Recorded Salary
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-900">
              PKR 100,000
            </div>
          </div>
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/60 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-800">
              Unallocated Budget
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-indigo-700">
              PKR 20,000
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Planned Expenses
            </div>
            <div className="mt-1 font-mono text-base font-bold text-slate-800">
              PKR 55,000
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Planned Savings
            </div>
            <div className="mt-1 font-mono text-base font-bold text-[#047857]">
              PKR 25,000
            </div>
          </div>
        </div>

        {/* Envelopes Breakdown */}
        <div className="space-y-2.5 pt-1">
          {envelopes.map((env) => (
            <div
              key={env.name}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  {env.name}
                </div>
                <div className="text-[11px] text-slate-500">{env.category}</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-xs font-bold text-slate-900">
                  {env.amount}
                </div>
                <div className="text-[10px] text-slate-400">{env.share}% planned</div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/50 px-4 py-3 text-xs text-indigo-950 leading-relaxed">
          <span className="font-semibold">Rule check:</span> Planned allocations help you decide ahead of time. They do not reduce your Recorded Salary Remaining (Estimate) until actual expenses or savings are recorded.
        </div>
      </div>
    </div>
  );
}

/**
 * Refined product preview combining Salary, Expenses, Savings & Historical isolation.
 */
export function PeriodWorkflowPreview() {
  const periods = [
    {
      month: 'October 2026',
      status: 'Selected Period',
      salary: 'PKR 100,000',
      expenses: 'PKR 48,500',
      savings: 'PKR 25,000',
      remaining: 'PKR 26,500',
      active: true,
    },
    {
      month: 'September 2026',
      status: 'Historical Period',
      salary: 'PKR 100,000',
      expenses: 'PKR 52,000',
      savings: 'PKR 22,000',
      remaining: 'PKR 26,000',
      active: false,
    },
    {
      month: 'August 2026',
      status: 'Historical Period',
      salary: 'PKR 95,000',
      expenses: 'PKR 51,000',
      savings: 'PKR 20,000',
      remaining: 'PKR 24,000',
      active: false,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
        <div>
          <div className="text-xs font-bold text-slate-900">
            Independent Calendar-Month Ledgers
          </div>
          <div className="text-[11px] text-slate-500">
            Illustrative multi-period comparison · Demo figures
          </div>
        </div>
        <Badge variant="brand" size="sm">
          Isolated Monthly Records
        </Badge>
      </div>

      <div className="divide-y divide-slate-100">
        {periods.map((period) => (
          <div
            key={period.month}
            className={`p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              period.active ? 'bg-[#ECFDF5]/40' : 'bg-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                  period.active ? 'bg-[#047857]' : 'bg-slate-300'
                }`}
              />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {period.month}
                </div>
                <div className="text-[11px] text-slate-500">{period.status}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Salary
                </div>
                <div className="font-mono font-semibold text-slate-900">
                  {period.salary}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Expenses
                </div>
                <div className="font-mono font-semibold text-rose-600">
                  {period.expenses}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Savings
                </div>
                <div className="font-mono font-semibold text-[#047857]">
                  {period.savings}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Remaining (Est.)
                </div>
                <div className="font-mono font-bold text-slate-900">
                  {period.remaining}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
