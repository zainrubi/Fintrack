'use client';

import React, { useState } from 'react';
import {
  Calculator,
  Calendar,
  CheckCircle2,
  PiggyBank,
  Receipt,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  BudgetCard,
  DiscreteTabs,
  FluidTabs,
  MinimalCarousel,
  type CarouselCard,
} from '@/components/watermelon';

export function HomeStructureLens() {
  const [lens, setLens] = useState('clarity');

  const lensDetails: Record<string, { label: string; summary: string }> = {
    drift: {
      label: 'Why Plans Drift',
      summary:
        'When planned targets, bills, and savings sit in one mental bucket, mid-month figures lose meaning.',
    },
    structure: {
      label: 'Monthly Anchor',
      summary:
        'Selecting one calendar month and recording one primary salary gives every decision a fixed anchor.',
    },
    clarity: {
      label: 'Honest Estimate',
      summary:
        'Recorded Salary Remaining (Estimate) updates strictly from actual logged expenses and savings.',
    },
  };

  const active = lensDetails[lens] ?? lensDetails.clarity;

  return (
    <div className="space-y-4">
      <FluidTabs
        activeId={lens}
        onChange={setLens}
        tabs={[
          { id: 'drift', label: 'The Problem', icon: <Receipt size={15} /> },
          { id: 'structure', label: 'Monthly Anchor', icon: <Calendar size={15} /> },
          { id: 'clarity', label: 'Fintrack Clarity', icon: <Sparkles size={15} /> },
        ]}
      />
      <div className="rounded-xl border border-emerald-200/70 bg-[#ECFDF5]/60 px-4 py-3 text-xs sm:text-sm text-emerald-950">
        <span className="font-bold text-[#047857]">{active.label}: </span>
        <span>{active.summary}</span>
      </div>
    </div>
  );
}

const HOME_CAROUSEL_CARDS: CarouselCard[] = [
  {
    id: 'salary',
    title: 'Recorded Salary',
    value: 'PKR 100,000',
    summary:
      'One editable primary salary anchors each calendar month and activates that Financial Period.',
    color: 'bg-[#064E3B]',
    icon: Wallet,
  },
  {
    id: 'budget',
    title: 'Zero-Based Plan',
    value: 'PKR 80,000 Planned',
    summary:
      'Assign envelopes for housing, daily costs, and savings before spending starts—leaving PKR 20,000 unallocated.',
    color: 'bg-indigo-700',
    icon: Calculator,
  },
  {
    id: 'expenses',
    title: 'Actual Expenses',
    value: 'PKR 48,500',
    summary:
      'Log Fixed and Variable expenses manually so living overhead and flexible spending stay distinct.',
    color: 'bg-rose-600',
    icon: Receipt,
  },
  {
    id: 'savings',
    title: 'Actual Savings',
    value: 'PKR 25,000',
    summary:
      'Track emergency reserve and goal contributions separately—savings are never counted as expenses.',
    color: 'bg-[#047857]',
    icon: PiggyBank,
  },
];

export function HomeModulesCarousel() {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
            Interactive Module Deck
          </p>
          <p className="text-xs text-slate-600">
            Click any module card to expand how it works with illustrative PKR 100,000 demo data.
          </p>
        </div>
      </div>
      <MinimalCarousel cards={HOME_CAROUSEL_CARDS} />
    </div>
  );
}

export function HomeBudgetInteractiveCard() {
  return <BudgetCard month="October 2026" />;
}

const PERIOD_DETAILS: Record<
  string,
  {
    month: string;
    salary: string;
    expenses: string;
    savings: string;
    remaining: string;
    note: string;
  }
> = {
  oct: {
    month: 'October 2026',
    salary: 'PKR 100,000',
    expenses: 'PKR 48,500',
    savings: 'PKR 25,000',
    remaining: 'PKR 26,500',
    note: 'Current Selected Financial Period · 25.0% savings rate',
  },
  sep: {
    month: 'September 2026',
    salary: 'PKR 100,000',
    expenses: 'PKR 52,000',
    savings: 'PKR 22,000',
    remaining: 'PKR 26,000',
    note: 'Historical Period · Independently editable without touching October',
  },
  aug: {
    month: 'August 2026',
    salary: 'PKR 95,000',
    expenses: 'PKR 51,000',
    savings: 'PKR 20,000',
    remaining: 'PKR 24,000',
    note: 'Historical Period · Preserved baseline for 3-month trend reports',
  },
};

export function HomePeriodFocusTabs() {
  const [periodKey, setPeriodKey] = useState('oct');
  const active = PERIOD_DETAILS[periodKey] ?? PERIOD_DETAILS.oct;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Period Inspector (Demo)
          </p>
          <p className="text-xs text-slate-600">
            Switch calendar months to preview isolated ledger metrics.
          </p>
        </div>

        <DiscreteTabs
          activeTab={periodKey}
          onTabChange={setPeriodKey}
          tabs={[
            { id: 'oct', label: 'Oct 2026', icon: <CheckCircle2 size={15} /> },
            { id: 'sep', label: 'Sep 2026', icon: <Calendar size={15} /> },
            { id: 'aug', label: 'Aug 2026', icon: <Calendar size={15} /> },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Recorded Salary
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
            {active.salary}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Actual Expenses
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-rose-600">
            {active.expenses}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Actual Savings
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-[#047857]">
            {active.savings}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Remaining (Est.)
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
            {active.remaining}
          </div>
        </div>
      </div>

      <p className="text-[11px] font-medium text-slate-500">{active.note}</p>
    </div>
  );
}
