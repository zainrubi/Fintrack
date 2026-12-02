import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  HowItWorksInteractiveWalkthrough,
  HowItWorksRoutineChecklist,
  MarketingContainer,
  MarketingCTA,
} from '@/components/marketing';
import { ShimmerLink } from '@/components/watermelon';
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
    image: '/images/features-workspace.jpg',
    imageAlt: 'Minimalist desk workspace ready for setting up a monthly salary period',
    previewLabel: 'Period Anchor · October 2026',
    previewMetric: 'PKR 100,000 Primary Salary',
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
    image: '/images/features-budgeting.jpg',
    imageAlt: 'Tabbed planning notebook, pen, and calculator for zero-based monthly budgeting',
    previewLabel: 'Zero-Based Plan · Demo',
    previewMetric: 'PKR 55,000 Expenses + PKR 25,000 Savings',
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
    image: '/images/features-expenses.jpg',
    imageAlt: 'Hands calculating outflows and writing expenses in a manual ledger',
    previewLabel: 'Actual Ledger · Demo',
    previewMetric: 'PKR 48,500 Expenses · PKR 25,000 Savings',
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
    image: '/images/features-reports.jpg',
    imageAlt: 'Financial report chart and calculator showing multi-month progress trends',
    previewLabel: 'Remaining Estimate · Demo',
    previewMetric: 'PKR 26,500 Remaining (25.0% Saved)',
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
      {/* Header with Monthly Calendar Routine Photography */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <MarketingContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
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
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <ShimmerLink href="/register" variant="primary" className="h-11 px-5">
                  <span>Start Your First Month</span>
                  <ArrowRightIcon size={16} />
                </ShimmerLink>
                <Link
                  href="/features"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Explore All Features
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-lg shadow-slate-900/5 aspect-[3/2]">
                <Image
                  src="/images/how-it-works-routine.jpg"
                  alt="Open monthly calendar planner notebook with pen, green plant, and morning coffee"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* Four-Step Editorial Timeline + Watermelon Walkthrough & Checklist */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <MarketingContainer>
          {/* Interactive Watermelon StepIndicator + StepPager */}
          <div className="max-w-4xl mx-auto">
            <HowItWorksInteractiveWalkthrough />
          </div>

          <div className="relative space-y-8 max-w-5xl mx-auto">
            {STEPS.map((step) => (
              <Card
                key={step.number}
                className="p-6 sm:p-8 relative overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                  {/* Step Editorial Content */}
                  <div className="lg:col-span-7 flex flex-col sm:flex-row items-start gap-5">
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

                  {/* Step Visual Photography + Preview Strip */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100 aspect-[3/2]">
                      <Image
                        src={step.image}
                        alt={step.imageAlt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 40vw"
                      />
                    </div>
                    <div className="rounded-xl border border-emerald-200/70 bg-[#ECFDF5]/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-emerald-950">
                        {step.previewLabel}
                      </span>
                      <span className="font-mono font-bold text-[#047857]">
                        {step.previewMetric}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Intentional Manual Control Callout + Watermelon OnboardingChecklist */}
          <div className="mt-12 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                Manual Clarity Guarantee
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Why Fintrack Does Not Sync With Bank Accounts
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Fintrack is built as a manual personal finance ledger, not a banking application. By entering your monthly salary, expenses, and savings contributions deliberately, you stay aware of every rupee and avoid broken bank connections, duplicate imports, or misleading balance figures.
              </p>
              <div className="pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#064E3B] transition-colors"
                >
                  <span>Read our philosophy on manual clarity</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HowItWorksRoutineChecklist />
            </div>
          </div>
        </MarketingContainer>
      </section>

      <MarketingCTA />
    </>
  );
}
