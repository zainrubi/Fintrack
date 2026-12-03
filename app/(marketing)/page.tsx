import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  FeatureCard,
  HandwrittenNote,
  HeroDashboardPreview,
  HomeBudgetInteractiveCard,
  HomeModulesCarousel,
  HomePeriodFocusTabs,
  HomeStructureLens,
  JitterSalaryShowcase,
  MarketingContainer,
  MarketingCTA,
  PeriodWorkflowPreview,
  SectionHeading,
  ZbbPlanPreview,
} from '@/components/marketing';
import { ShimmerLink } from '@/components/watermelon';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRightIcon,
  BarChart3Icon,
  CalculatorIcon,
  CheckCircleIcon,
  PiggyBankIcon,
  ReceiptIcon,
  WalletIcon,
} from '@/components/ui/icons';

export const metadata: Metadata = {
  title: {
    absolute: 'Fintrack — Take Control of Every Rupee',
  },
  description:
    'Plan your monthly salary, understand where your money goes, and build savings with a manual, zero-based personal finance workspace.',
};

export default function MarketingHomePage() {
  return (
    <>
      {/* ===================================================================== */}
      {/* 1. Hero Section                                                       */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[520px] rounded-full bg-emerald-50/80 blur-3xl"
        />

        <MarketingContainer className="relative py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-5 space-y-6">
              <Badge variant="brand" size="md" dot>
                Manual Monthly Salary Planning
              </Badge>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Take Control of{' '}
                <span className="text-[#047857]">Every Rupee.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Plan your monthly salary, understand where your money goes, and build savings with a financial plan that makes sense.
              </p>

              {/* Hero CTAs (Watermelon ShimmerLink) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <ShimmerLink href="/register" variant="primary">
                  <span>Get Started Free</span>
                  <ArrowRightIcon size={16} />
                </ShimmerLink>
                <Link
                  href="/features"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Explore Features
                </Link>
              </div>

              {/* Grounded product truths */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon size={15} className="text-[#047857] shrink-0" />
                  <span>Explicit calendar-month periods</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon size={15} className="text-[#047857] shrink-0" />
                  <span>Zero-based salary allocation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon size={15} className="text-[#047857] shrink-0" />
                  <span>Manual ledger — no bank feeds</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon size={15} className="text-[#047857] shrink-0" />
                  <span>Savings never counted as expenses</span>
                </div>
              </div>
            </div>

            {/* Right Product Preview */}
            <div className="lg:col-span-7">
              <HeroDashboardPreview />
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* ===================================================================== */}
      {/* 1.5. Jitter Product Showcase — Your Financial Journey                 */}
      {/* ===================================================================== */}
      <JitterSalaryShowcase />

      {/* ===================================================================== */}
      {/* 2. Problem & Solution + Lifestyle Photography (Watermelon FluidTabs)  */}
      {/* ===================================================================== */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <MarketingContainer className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <Badge variant="neutral" size="md">
                Why Most Monthly Plans Drift
              </Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                Knowing Your Salary Is Easy. Knowing Where It Goes Is the Challenge.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Payday feels clear for the first few days. Then rent, utility bills, groceries, family obligations, and unplanned spending blur together. By mid-month, it is hard to tell how much of your salary is truly spoken for and how much remains.
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                Fintrack brings deliberate order to each calendar month. You explicitly choose a month, record one primary net salary, plan your zero-based budget, and manually log real expenses and savings contributions in one calm place.
              </p>

              <HomeStructureLens />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-lg shadow-slate-900/5 aspect-[3/2]">
                <Image
                  src="/images/home-planning.jpg"
                  alt="Salaried professional calmly reviewing monthly expenses and savings in a personal notebook alongside a laptop"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Contrast card: Before */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Without Monthly Structure
                  </div>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span>Planned spending and actual outflows mixed together</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span>Savings treated like another cost or skipped at month-end</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span>No clean boundary between last month and this month</span>
                    </li>
                  </ul>
                </div>

                {/* Contrast card: With Fintrack */}
                <div className="rounded-2xl border-2 border-[#047857]/25 bg-[#ECFDF5]/60 p-5 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                    With Fintrack
                  </div>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800 font-medium">
                    <li className="flex items-start gap-2.5">
                      <CheckCircleIcon size={15} className="text-[#047857] mt-0.5 shrink-0" />
                      <span>One Recorded Salary anchors each calendar month</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircleIcon size={15} className="text-[#047857] mt-0.5 shrink-0" />
                      <span>Zero-Based Budget plans stay separate from real outflows</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircleIcon size={15} className="text-[#047857] mt-0.5 shrink-0" />
                      <span>Clear Recorded Salary Remaining (Estimate) at a glance</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* ===================================================================== */}
      {/* 3. Core Features Grid + Interactive MinimalCarousel                   */}
      {/* ===================================================================== */}
      <section className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
        <MarketingContainer>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading
              align="left"
              eyebrow="Core Capabilities"
              title="Everything Required for Intentional Monthly Discipline"
              description="Five focused modules built around how salaried households actually plan, spend, and save each month."
            />
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#064E3B] transition-colors shrink-0"
            >
              <span>See all 6 features in detail</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          {/* Interactive Watermelon MinimalCarousel + Savings Lifestyle Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch">
            <div className="lg:col-span-7">
              <HomeModulesCarousel />
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-6 space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-slate-200/80 aspect-[3/2]">
                <Image
                  src="/images/features-savings.jpg"
                  alt="Green savings bank, calculator, and ledger pad illustrating dedicated savings tracking"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Dedicated Non-Expense Savings
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Money set aside for emergencies and future goals reduces your remaining salary estimate while staying strictly separate from everyday expenses.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              accent="emerald"
              icon={<WalletIcon size={22} />}
              title="Monthly Salary Recording"
              description="Explicitly choose a calendar month and record one editable primary net salary to activate that Financial Period."
              highlights={[
                'One primary salary per month per user',
                'Historical months stay independently editable',
              ]}
            />

            <FeatureCard
              accent="indigo"
              icon={<CalculatorIcon size={22} />}
              title="Zero-Based Budgeting"
              description="Allocate your recorded salary across planned expense and savings categories before you spend, tracking your Unallocated Budget."
              highlights={[
                'Forward-looking planning envelopes',
                'Strict separation from actual spending',
              ]}
            />

            <FeatureCard
              accent="rose"
              icon={<ReceiptIcon size={22} />}
              title="Expense Management"
              description="Record actual out-of-pocket expenses, classify Fixed vs. Variable costs, and search or filter across structured categories."
              highlights={[
                'Fixed living costs vs. variable lifestyle',
                'Requires an active period salary first',
              ]}
            />

            <FeatureCard
              accent="emerald"
              icon={<PiggyBankIcon size={22} />}
              title="Savings Tracking"
              description="Manually log contributions toward emergency reserves and personal goals without misclassifying savings as expenses."
              highlights={[
                'Non-expense savings accounting',
                'Tracks goal progress and runway',
              ]}
            />

            <FeatureCard
              accent="slate"
              icon={<BarChart3Icon size={22} />}
              title="Financial Reports"
              description="Review monthly averages, savings rates, and period-by-period summaries across Last 3 Months, 6 Months, 12 Months, and All Time."
              highlights={[
                'Cross-period totals and averages',
                'Recomputes cleanly from raw records',
              ]}
            />

            {/* Editorial Link Card */}
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-7 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Step-by-Step Routine
                </div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  See how all four steps connect across a real month.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Walk through recording salary, planning a budget, logging real expenses and savings, and reviewing your period summary.
                </p>
              </div>
              <div className="pt-6">
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#047857] hover:text-[#064E3B] transition-colors"
                >
                  <span>Read How It Works</span>
                  <ArrowRightIcon size={16} />
                </Link>
              </div>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* ===================================================================== */}
      {/* 4. Zero-Based Budgeting Highlight + Watermelon BudgetCard             */}
      {/* ===================================================================== */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <MarketingContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
              <div>
                <div className="hidden sm:flex justify-start pl-3 pb-2">
                  <HandwrittenNote
                    text="Every rupee has a clear purpose before spending begins"
                    direction="down-right"
                  />
                </div>
                <ZbbPlanPreview />
              </div>

              <HomeBudgetInteractiveCard />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
              <Badge variant="budget" size="md">
                Zero-Based Budgeting
              </Badge>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                Give Every Rupee a Job Before the Month Unfolds.
              </h2>

              <p className="text-base text-slate-600 leading-relaxed">
                With Zero-Based Budgeting, you start from your month&apos;s Recorded Salary and intentionally assign planned amounts to essential bills, variable spending, and savings targets until your Unallocated Budget reaches zero.
              </p>

              {/* Explicit breakdown callout */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Illustrative Monthly Example (Demo Data)
                </div>
                <div className="grid grid-cols-2 gap-y-2.5 text-sm">
                  <span className="text-slate-600">Recorded Salary</span>
                  <span className="text-right font-mono font-bold text-slate-900">
                    PKR 100,000
                  </span>
                  <span className="text-slate-600">Planned Expenses</span>
                  <span className="text-right font-mono font-semibold text-slate-800">
                    PKR 55,000
                  </span>
                  <span className="text-slate-600">Planned Savings</span>
                  <span className="text-right font-mono font-semibold text-[#047857]">
                    PKR 25,000
                  </span>
                  <span className="pt-2 border-t border-slate-100 font-semibold text-indigo-900">
                    Unallocated Budget
                  </span>
                  <span className="pt-2 border-t border-slate-100 text-right font-mono font-bold text-indigo-700">
                    PKR 20,000
                  </span>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm aspect-[3/2]">
                <Image
                  src="/images/features-budgeting.jpg"
                  alt="Organized budget planning notebook with colored section tabs, pen, and desk calculator"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>

              <p className="text-sm text-slate-600 leading-relaxed border-l-2 border-indigo-500 pl-4">
                <strong>Important distinction:</strong> Planned allocations are forward-looking intentions—they are separate from actual expenses and actual savings contributions. Only actual recorded expenses and actual savings contributions reduce your Recorded Salary Remaining (Estimate).
              </p>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* ===================================================================== */}
      {/* 5. Product Preview — Independent Monthly Ledgers (DiscreteTabs)       */}
      {/* ===================================================================== */}
      <section className="py-16 sm:py-24 bg-white border-t border-slate-200/80">
        <MarketingContainer>
          <SectionHeading
            eyebrow="Calendar-Month Independence"
            title="Every Financial Month Stands on Its Own"
            description="Review October, revisit September, or compare past periods without ever scrambling balances across months."
            className="mb-10"
          />

          <div className="max-w-4xl mx-auto space-y-5">
            <HomePeriodFocusTabs />

            <PeriodWorkflowPreview />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="text-xs font-bold text-slate-900">
                  No Date Guessing
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  You explicitly choose which Financial Period a record belongs to—never inferred automatically from entry dates.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="text-xs font-bold text-slate-900">
                  Isolated Historical Edits
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Updating a past expense or salary recalculates only that month and aggregate reports—other months stay untouched.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="text-xs font-bold text-slate-900">
                  Transparent Estimates
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Recorded Salary Remaining (Estimate) reflects your manual entries directly without banking terminology.
                </p>
              </div>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* ===================================================================== */}
      {/* 6. Final CTA                                                          */}
      {/* ===================================================================== */}
      <MarketingCTA />
    </>
  );
}
