'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Calculator,
  Receipt,
  Wallet,
} from 'lucide-react';
import { FaCalculator, FaChartBar, FaReceipt, FaWallet } from 'react-icons/fa';
import {
  OnboardingChecklist,
  StepIndicator,
  StepPager,
} from '@/components/watermelon';

const ROUTINE_SUMMARIES = [
  {
    id: 1,
    title: '01 · Record Your Salary',
    subtitle: 'Explicit calendar month + one primary salary',
    detail:
      'Choose October 2026 and enter PKR 100,000. This activates the period so planning and outflow logging can begin.',
    formula: 'Anchor: Selected Period Salary = PKR 100,000',
  },
  {
    id: 2,
    title: '02 · Plan Your Budget',
    subtitle: 'Zero-based envelopes before spending begins',
    detail:
      'Allocate PKR 55,000 to planned expenses and PKR 25,000 to planned savings—leaving PKR 20,000 unallocated to assign.',
    formula: 'Unallocated Budget = Salary − Planned Expenses − Planned Savings',
  },
  {
    id: 3,
    title: '03 · Track Expenses and Savings',
    subtitle: 'Manual outflows with non-expense savings',
    detail:
      'Log Fixed and Variable actual expenses alongside actual savings goal deposits without mixing savings into expenses.',
    formula: 'Actual Outflows = Actual Expenses + Actual Savings',
  },
  {
    id: 4,
    title: '04 · Review Your Progress',
    subtitle: 'Honest remaining estimate & multi-period trends',
    detail:
      'Check Recorded Salary Remaining (Estimate) and compare 3-month, 6-month, 12-month, and All Time trends.',
    formula: 'Remaining (Est.) = Recorded Salary − Actual Expenses − Actual Savings',
  },
];

export function HowItWorksInteractiveWalkthrough() {
  const [activeStep, setActiveStep] = useState(0);
  const active = ROUTINE_SUMMARIES[activeStep] ?? ROUTINE_SUMMARIES[0];

  return (
    <div className="mb-12 rounded-2xl border border-emerald-200/80 bg-white p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            Interactive Monthly Walkthrough
          </span>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Step Through the 4-Part Routine
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-xs font-semibold text-[#047857]">
          Step {activeStep + 1} of 4
        </span>
      </div>

      {/* Watermelon StepIndicator */}
      <StepIndicator
        activeStep={activeStep}
        onStepChange={setActiveStep}
        steps={[
          { id: 'salary', label: '1. Record Salary', icon: FaWallet },
          { id: 'budget', label: '2. Plan Budget', icon: FaCalculator },
          { id: 'track', label: '3. Track Outflows', icon: FaReceipt },
          { id: 'review', label: '4. Review Progress', icon: FaChartBar },
        ]}
      />

      {/* Watermelon StepPager */}
      <div className="py-2">
        <StepPager
          activeStep={activeStep}
          onStepChange={setActiveStep}
          steps={[
            { id: 1, label: 'Record Your Salary', subtitle: 'Foundation Step', icon: Wallet },
            { id: 2, label: 'Plan Your Budget', subtitle: 'Zero-Based Allocation', icon: Calculator },
            { id: 3, label: 'Track Expenses & Savings', subtitle: 'Manual Ledger Discipline', icon: Receipt },
            { id: 4, label: 'Review Your Progress', subtitle: 'Multi-Period Clarity', icon: BarChart3 },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 space-y-2">
        <div className="text-xs font-bold text-slate-900">{active.title}</div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {active.detail}
        </p>
        <div className="font-mono text-[11px] font-semibold text-[#047857] pt-1">
          {active.formula}
        </div>
      </div>
    </div>
  );
}

export function HowItWorksRoutineChecklist() {
  return (
    <OnboardingChecklist
      title="Monthly Period Readiness Checklist"
      defaultExpanded
      steps={[
        { id: 1, title: 'Select calendar month (e.g., October 2026)', isCompleted: true },
        { id: 2, title: 'Record primary net salary (PKR 100,000)', isCompleted: true },
        { id: 3, title: 'Allocate Zero-Based Budget envelopes', isCompleted: true },
        { id: 4, title: 'Log Fixed & Variable actual expenses', isCompleted: false },
        { id: 5, title: 'Record dedicated savings reserve deposit', isCompleted: false },
      ]}
    />
  );
}
