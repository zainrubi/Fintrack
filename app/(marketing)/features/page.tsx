import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MarketingContainer,
  MarketingCTA,
  PeriodWorkflowPreview,
  SectionHeading,
  ZbbPlanPreview,
} from '@/components/marketing';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  ArrowRightIcon,
  BarChart3Icon,
  CalculatorIcon,
  CalendarIcon,
  CheckCircleIcon,
  PiggyBankIcon,
  ReceiptIcon,
  WalletIcon,
} from '@/components/ui/icons';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Explore Fintrack features: Monthly Salary Recording, Zero-Based Budgeting, Expense Management, Savings Tracking, Financial Reports, and Financial Period History.',
};

export default function FeaturesPage() {
  return (
    <>
      {/* Hero Header */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <MarketingContainer>
          <div className="max-w-3xl space-y-5">
            <Badge variant="brand" size="md" dot>
              Product Features
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Six Focused Capabilities Built for{' '}
              <span className="text-[#047857]">Monthly Salary Clarity.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Fintrack strips away banking noise and confusing account balances. Every feature works around one clear calendar-month cycle: record your salary, plan your budget, track actual expenses and savings, and review your progress.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#047857] px-5 text-sm font-semibold text-white shadow-xs hover:bg-[#064E3B] transition-colors"
              >
                <span>Create Free Account</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* Feature 1 & 2: Salary Recording & Zero-Based Budgeting (Editorial Deep-Dive) */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <MarketingContainer className="space-y-16">
          {/* 1. Monthly Salary Recording */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200/70 bg-[#ECFDF5] text-[#047857]">
                <WalletIcon size={22} />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                01 · Period Activation
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Monthly Salary Recording
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Select any calendar month explicitly and enter your primary net salary for that period. Storing the primary salary activates that Financial Period so you can begin budgeting and logging monthly outflows.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircleIcon size={17} className="text-[#047857] mt-0.5 shrink-0" />
                  <span>Exactly one editable primary Recorded Salary per calendar month.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircleIcon size={17} className="text-[#047857] mt-0.5 shrink-0" />
                  <span>No ambiguous &ldquo;pending&rdquo; or bank confirmation states—manual entry records it immediately.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircleIcon size={17} className="text-[#047857] mt-0.5 shrink-0" />
                  <span>Sequential clarity ensures monthly expenses and savings always anchor to a recorded salary.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <Card className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Record Primary Salary
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Illustrative Demo Preview
                    </div>
                  </div>
                  <Badge variant="brand" size="sm">
                    October 2026
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Selected Calendar Month
                    </div>
                    <div className="mt-1 text-sm font-bold text-slate-900">
                      October 2026
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5]/60 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Recorded Salary
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#047857]">
                      PKR 100,000.00
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Payment dates are kept solely for chronological ordering inside your ledger—your selected calendar month always governs the Financial Period.
                </p>
              </Card>
            </div>
          </div>

          {/* 2. Zero-Based Budgeting */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-6 border-t border-slate-200/80">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <ZbbPlanPreview />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-200/70 bg-indigo-50 text-indigo-700">
                <CalculatorIcon size={22} />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                02 · Forward-Looking Plan
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Zero-Based Budgeting
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Plan how your recorded salary should be distributed across living costs, savings reserves, and personal categories while watching your Unallocated Budget update live until every rupee is assigned.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircleIcon size={17} className="text-indigo-600 mt-0.5 shrink-0" />
                  <span>Unallocated Budget equals Recorded Salary minus total planned allocations.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircleIcon size={17} className="text-indigo-600 mt-0.5 shrink-0" />
                  <span>Planned allocations never subtract from your actual Recorded Salary Remaining (Estimate).</span>
                </li>
              </ul>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* Feature 3, 4, 5: Core Ledger & Analytics Cards */}
      <section className="py-16 sm:py-20 bg-white border-y border-slate-200/80">
        <MarketingContainer>
          <SectionHeading
            eyebrow="Outflows, Reserves & Insights"
            title="Track Reality Clearly Without Accounting Confusion"
            description="Every transaction is recorded with clear intent so expenses, savings contributions, and multi-month performance remain unambiguous."
            className="mb-12"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 3. Expense Management */}
            <Card className="p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-rose-200/70 bg-rose-50 text-rose-600">
                    <ReceiptIcon size={22} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    03 · Outflows
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  Expense Management
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Record, categorize, search, and review actual expenses inside the selected period. Classify each item as Fixed or Variable so you can see fixed living overhead separately from day-to-day spending.
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Apartment Rent</span>
                  <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                    Fixed
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Weekly Groceries</span>
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                    Variable
                  </span>
                </div>
                <div className="pt-1 text-[11px] text-slate-500">
                  Illustrative demo tags · Search &amp; category filters
                </div>
              </div>
            </Card>

            {/* 4. Savings Tracking */}
            <Card className="p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200/70 bg-[#ECFDF5] text-[#047857]">
                    <PiggyBankIcon size={22} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    04 · Reserves
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  Savings Tracking
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Manually log contributions toward dedicated savings goals and an emergency reserve. Savings reduce your Recorded Salary Remaining (Estimate) while remaining strictly excluded from expense totals.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200/70 bg-[#ECFDF5]/60 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold text-emerald-950">
                  <span>Emergency Reserve (Demo)</span>
                  <span className="font-mono text-[#047857]">66%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
                  <div className="h-full w-2/3 rounded-full bg-[#047857]" />
                </div>
                <div className="text-[11px] text-emerald-800/80">
                  Non-expense accounting · Tracks goal runway
                </div>
              </div>
            </Card>

            {/* 5. Financial Reports */}
            <Card className="p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
                    <BarChart3Icon size={22} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    05 · Insights
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  Financial Reports
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Understand cumulative Recorded Salary, Actual Expenses, Actual Savings, monthly averages, and aggregate savings rates across Last 3 Months, Last 6 Months, Last 12 Months, and All Time.
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 space-y-2 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white">
                    Last 3M
                  </span>
                  <span className="rounded-md bg-white border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600">
                    Last 6M
                  </span>
                  <span className="rounded-md bg-white border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600">
                    12M
                  </span>
                  <span className="rounded-md bg-white border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600">
                    All Time
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 pt-1">
                  Computed directly from your stored monthly records
                </div>
              </div>
            </Card>
          </div>
        </MarketingContainer>
      </section>

      {/* Feature 6: Financial Period History */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <MarketingContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs">
                <CalendarIcon size={22} />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                06 · Isolated Archives
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Financial Period History
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Switch back to any historical calendar month at any time to review or update records. Each period remains an isolated ledger—editing a past month updates only that month&apos;s summary and multi-period totals without touching neighboring months.
              </p>
            </div>

            <div className="lg:col-span-7">
              <PeriodWorkflowPreview />
            </div>
          </div>
        </MarketingContainer>
      </section>

      <MarketingCTA />
    </>
  );
}
