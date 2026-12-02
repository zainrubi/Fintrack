'use client';

import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Fuel,
  Home,
  Lock,
  ShoppingBasket,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  ActivitiesCard,
  ContinuousTabs,
  DiscreteTabs,
  LabeledProgressIndicator,
  TransactionList,
  type ManualExpenseEntry,
} from '@/components/watermelon';

export function FeaturesSalaryActivities() {
  return (
    <ActivitiesCard
      defaultOpen
      headerIcon={<Wallet size={20} />}
      title="Period Activation Sequence"
      subtitle="Manual monthly salary setup · October 2026"
      activities={[
        {
          icon: <CalendarCheck size={17} />,
          title: 'Calendar Month Selected',
          desc: 'Explicit period: October 2026',
          time: 'Step 1',
        },
        {
          icon: <Wallet size={17} />,
          title: 'Primary Recorded Salary Saved',
          desc: 'One editable anchor per month',
          time: 'PKR 100,000',
        },
        {
          icon: <Lock size={17} />,
          title: 'Budget & Ledger Unlocked',
          desc: 'Planning, expenses & savings active',
          time: 'Ready',
        },
      ]}
    />
  );
}

const DEMO_EXPENSE_ENTRIES: ManualExpenseEntry[] = [
  {
    id: 'exp-1',
    icon: <Home size={16} />,
    name: 'Apartment Rent',
    category: 'Housing',
    classification: 'Fixed',
    amount: 'PKR 26,000',
    date: 'Oct 02, 2026',
    period: 'October 2026',
    note: 'Monthly lease payment',
  },
  {
    id: 'exp-2',
    icon: <Zap size={16} />,
    name: 'Electricity & Gas Bills',
    category: 'Utilities',
    classification: 'Fixed',
    amount: 'PKR 6,000',
    date: 'Oct 08, 2026',
    period: 'October 2026',
    note: 'Standard utility bills',
  },
  {
    id: 'exp-3',
    icon: <ShoppingBasket size={16} />,
    name: 'Weekly Groceries',
    category: 'Groceries',
    classification: 'Variable',
    amount: 'PKR 11,500',
    date: 'Oct 14, 2026',
    period: 'October 2026',
    note: 'Household produce & staples',
  },
  {
    id: 'exp-4',
    icon: <Fuel size={16} />,
    name: 'Fuel & Daily Commute',
    category: 'Transport',
    classification: 'Variable',
    amount: 'PKR 5,000',
    date: 'Oct 19, 2026',
    period: 'October 2026',
    note: 'Office commute expenses',
  },
];

export function FeaturesExpenseInspector() {
  return <TransactionList entries={DEMO_EXPENSE_ENTRIES} />;
}

export function FeaturesSavingsProgress() {
  return (
    <div className="rounded-xl border border-emerald-200/70 bg-[#ECFDF5]/60 p-4 space-y-2.5">
      <LabeledProgressIndicator
        labels={[
          'Emergency Reserve (Demo)',
          'PKR 165,000 / PKR 250,000 Goal',
          'Non-expense savings accounting',
        ]}
        progress="66%"
      />
      <p className="text-[11px] text-emerald-900/80">
        Contributions grow goal balances without inflating monthly expenses.
      </p>
    </div>
  );
}

const REPORT_RANGES: Record<
  string,
  {
    periodLabel: string;
    avgSalary: string;
    avgExpenses: string;
    avgSavings: string;
    savingsRate: string;
  }
> = {
  '3m': {
    periodLabel: 'Aug – Oct 2026 (3 Months)',
    avgSalary: 'PKR 98,333',
    avgExpenses: 'PKR 50,500',
    avgSavings: 'PKR 22,333',
    savingsRate: '22.7%',
  },
  '6m': {
    periodLabel: 'May – Oct 2026 (6 Months)',
    avgSalary: 'PKR 96,667',
    avgExpenses: 'PKR 51,200',
    avgSavings: 'PKR 21,000',
    savingsRate: '21.7%',
  },
  '12m': {
    periodLabel: 'Nov 2025 – Oct 2026 (12 Months)',
    avgSalary: 'PKR 93,500',
    avgExpenses: 'PKR 50,800',
    avgSavings: 'PKR 19,400',
    savingsRate: '20.7%',
  },
  all: {
    periodLabel: 'All Recorded Periods',
    avgSalary: 'PKR 91,000',
    avgExpenses: 'PKR 49,900',
    avgSavings: 'PKR 18,500',
    savingsRate: '20.3%',
  },
};

export function FeaturesReportsRangeCard() {
  const [range, setRange] = useState('3m');
  const active = REPORT_RANGES[range] ?? REPORT_RANGES['3m'];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 space-y-3">
      <ContinuousTabs
        activeId={range}
        onChange={setRange}
        size="sm"
        tone="slate"
        ariaLabel="Report period range"
        tabs={[
          { id: '3m', label: 'Last 3M' },
          { id: '6m', label: 'Last 6M' },
          { id: '12m', label: '12M' },
          { id: 'all', label: 'All Time' },
        ]}
      />

      <div className="rounded-lg border border-slate-200/80 bg-white p-3 space-y-2 text-xs">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
          <span>{active.periodLabel}</span>
          <span className="font-mono text-[#047857] font-bold">
            {active.savingsRate} rate
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">
              Avg Salary
            </div>
            <div className="font-mono font-bold text-slate-900 text-[11px]">
              {active.avgSalary}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">
              Avg Spend
            </div>
            <div className="font-mono font-bold text-rose-600 text-[11px]">
              {active.avgExpenses}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">
              Avg Save
            </div>
            <div className="font-mono font-bold text-[#047857] text-[11px]">
              {active.avgSavings}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturesArchiveSelector() {
  const [selected, setSelected] = useState('oct');

  const descriptions: Record<string, string> = {
    oct: 'October 2026: Active Selected Period · PKR 100,000 salary, PKR 26,500 remaining estimate.',
    sep: 'September 2026: Historical Period · Isolated edits affect only September and aggregate reports.',
    aug: 'August 2026: Historical Period · PKR 95,000 salary, PKR 20,000 saved cleanly preserved.',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Quick Period Switcher
        </span>
        <DiscreteTabs
          activeTab={selected}
          onTabChange={setSelected}
          tabs={[
            { id: 'oct', label: 'Oct 2026', icon: <CheckCircle2 size={14} /> },
            { id: 'sep', label: 'Sep 2026', icon: <CalendarCheck size={14} /> },
            { id: 'aug', label: 'Aug 2026', icon: <CalendarCheck size={14} /> },
          ]}
        />
      </div>
      <p className="text-xs text-slate-600">{descriptions[selected]}</p>
    </div>
  );
}
