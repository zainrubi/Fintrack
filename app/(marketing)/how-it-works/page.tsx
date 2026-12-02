import type { Metadata } from 'next';
import Link from 'next/link';
import { MarketingContainer, MarketingCTA } from '@/components/marketing';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  ArrowRightIcon,
  BarChart3Icon,
  CalculatorIcon,
  CheckCircleIcon,
  ReceiptIcon,
  WalletIcon,
} from '@/components/ui/icons';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'A clearer monthly financial routine in four simple steps: Record Your Salary, Plan Your Budget, Track Expenses and Savings, and Review Your Progress.',
};

const STEPS = [
  {
    number: '01',
    title: 'Record Your Salary',
    subtitle: 'Choose a calendar month and activate your Financial Period',
    description:
      'Every Financial Period begins when you explicitly choose a calendar month and enter its primary Recorded Salary. There is one editable primary salary per month, giving your entire monthly plan a concrete starting anchor before any spending is logged.',
    note: 'Foundation step: Recording your monthly salary unlocks budgeting, expenses, and savings for that selected month.',
    icon: <WalletIcon size={22} />,
    accent: 'bg-[#ECFDF5] text-[#047857] border-emerald-200/70',
    details: [
      'Explicitly select your calendar month (for example, October 2026)',
      'Enter one primary net salary amount in PKR or your chosen base currency',
      'Edit the period salary later if corrections are needed—without altering other months',
    ],
  },
  {
    number: '02',
    title: 'Plan Your Budget',
    subtitle: 'Allocate your salary across planned categories',
    description:
      'Decide ahead of time how much of your Recorded Salary belongs to housing, utilities, groceries, personal categories, and savings targets. Watch your Unallocated Budget decrease as every rupee receives a clear purpose.',
    note: 'Planning stays separate: Planned budget envelopes never reduce your actual Recorded Salary Remaining (Estimate).',
    icon: <CalculatorIcon size={22} />,
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    details: [
      'Assign planned amounts across expense categories and savings goals',
      'Balance your Unallocated Budget toward zero before the month unfolds',
      'Use planned caps as clear targets when logging real transactions',
    ],
  },
  {
    number: '03',
    title: 'Track Expenses and Savings',
    subtitle: 'Manually record actual expenses and savings contributions',
    description:
      'As the month progresses, log actual out-of-pocket expenses tagged as Fixed or Variable, and manually record actual contributions to your emergency fund or savings goals. Savings contributions grow your reserves and are never counted as expenses.',
    note: 'Manual discipline: You stay in full control of every entry without automatic bank synchronization.',
    icon: <ReceiptIcon size={22} />,
    accent: 'bg-rose-50 text-rose-600 border-rose-200/70',
    details: [
      'Log actual expenses with category, Fixed/Variable classification, and notes',
      'Record savings contributions separately under dedicated goals',
      'Only actual expenses and actual savings reduce your remaining salary estimate',
    ],
  },
  {
    number: '04',
    title: 'Review Your Progress',
    subtitle: 'Understand remaining estimates and historical financial patterns',
    description:
      'Check your Selected Financial Period summary to see Recorded Salary, Actual Expenses, Actual Savings, and your Recorded Salary Remaining (Estimate). Across months, review 3-month, 6-month, 12-month, and All Time reports to spot real habits.',
    note: 'Honest math: If outflows ever exceed recorded salary, Fintrack clearly flags the excess instead of hiding it.',
    icon: <BarChart3Icon size={22} />,
    accent: 'bg-slate-100 text-slate-700 border-slate-200/80',
    details: [
      'Recorded Salary Remaining (Estimate) = Recorded Salary − Actual Expenses − Actual Savings',
      'Track monthly savings rate and fixed living cost overhead',
      'Revisit any past calendar month independently without disrupting newer periods',
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Header */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <MarketingContainer>
          <div className="max-w-3xl space-y-5">
            <Badge variant="brand" size="md" dot>
              The Monthly Routine
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              A Clearer Financial Routine in{' '}
              <span className="text-[#047857]">Four Simple Steps.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Instead of guessing from scattered balances or trying to reconcile automated bank feeds, Fintrack guides you through an intentional, repeatable monthly cycle anchored by your Recorded Salary.
            </p>
          </div>
        </MarketingContainer>
      </section>

      {/* Four-Step Editorial Timeline */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <MarketingContainer size="narrow">
          {/* Flow Bar Overview */}
          <div className="mb-12 rounded-2xl border border-emerald-200/70 bg-[#ECFDF5]/70 px-5 py-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-semibold text-emerald-950">
            <span>Select Calendar Month</span>
            <ArrowRightIcon size={14} className="text-[#047857]" />
            <span>1. Record Salary</span>
            <ArrowRightIcon size={14} className="text-[#047857]" />
            <span>2. Plan Budget</span>
            <ArrowRightIcon size={14} className="text-[#047857]" />
            <span>3. Log Expenses &amp; Savings</span>
            <ArrowRightIcon size={14} className="text-[#047857]" />
            <span>4. Review Progress</span>
          </div>

          <div className="relative space-y-8">
            {STEPS.map((step) => (
              <Card
                key={step.number}
                className="p-6 sm:p-8 relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-7">
                  {/* Step Number & Icon Column */}
                  <div className="flex items-center gap-4 sm:flex-col sm:items-center shrink-0">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${step.accent}`}
                    >
                      {step.icon}
                    </div>
                    <span className="font-mono text-xs font-bold tracking-widest text-slate-400">
                      STEP {step.number}
                    </span>
                  </div>

                  {/* Step Editorial Content */}
                  <div className="flex-1 space-y-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                        {step.title}
                      </h2>
                      <p className="text-sm font-medium text-[#047857] mt-0.5">
                        {step.subtitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {step.description}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {step.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircleIcon
                            size={16}
                            className="text-[#047857] mt-0.5 shrink-0"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
                      {step.note}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Intentional Manual Control Callout */}
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Why Fintrack Does Not Sync With Bank Accounts
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fintrack is built as a manual personal finance ledger, not a banking application. By entering your monthly salary, expenses, and savings contributions deliberately, you stay aware of every rupee and avoid broken bank connections, duplicate imports, or misleading balance figures.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#064E3B] transition-colors"
              >
                <span>Read our philosophy on manual clarity</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>
        </MarketingContainer>
      </section>

      <MarketingCTA />
    </>
  );
}
