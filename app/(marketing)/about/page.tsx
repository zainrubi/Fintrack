import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  AboutDisciplineLog,
  AboutPhilosophyLens,
  AboutPrinciplesAccordion,
  MarketingContainer,
  MarketingCTA,
} from '@/components/marketing';
import { ShimmerLink } from '@/components/watermelon';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  LayersIcon,
  TargetIcon,
} from '@/components/ui/icons';

export const metadata: Metadata = {
  title: 'About Fintrack',
  description:
    'A more thoughtful way to manage personal finances: manual control, calendar-month discipline, zero-based budgeting, and clarity over complexity.',
};

const PHILOSOPHY_PILLARS = [
  {
    icon: <TargetIcon size={20} />,
    title: 'Financial Clarity Over Complexity',
    description:
      'Many finance tools try to do everything at once—crowding the screen with automated feeds, noisy widgets, and conflicting numbers. Fintrack focuses cleanly on your monthly salary, planned budget, actual expenses, and savings.',
  },
  {
    icon: <CheckCircleIcon size={20} />,
    title: 'Manual Control & Transparency',
    description:
      'Recording your numbers intentionally builds genuine awareness. You never have to wonder why a balance changed unexpectedly or decode imported bank descriptions—every entry reflects your own clear record.',
  },
  {
    icon: <LayersIcon size={20} />,
    title: 'Separating Plans From Actuals',
    description:
      'Deciding to budget PKR 55,000 for expenses and PKR 25,000 for savings does not spend that money. Fintrack strictly separates Zero-Based Budget plans from actual logged transactions so your figures stay honest.',
  },
  {
    icon: <CalendarIcon size={20} />,
    title: 'Monthly Financial Discipline',
    description:
      'Life runs on monthly pay cycles. Structuring your ledger around explicit calendar months keeps each period self-contained, reviewable, and calm—while helping you observe steady progress over time.',
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <MarketingContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <Badge variant="brand" size="md" dot>
                About Fintrack
              </Badge>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                A More Thoughtful Way to Manage{' '}
                <span className="text-[#047857]">Personal Finances.</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Fintrack is designed around a simple belief: salaried professionals do not need a complicated financial cockpit. They need a calm, transparent monthly ledger where every rupee has a plan and every month makes sense.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <ShimmerLink href="/register" variant="primary" className="h-11 px-5">
                  <span>Start Your Monthly Ledger</span>
                  <ArrowRightIcon size={16} />
                </ShimmerLink>
                <Link
                  href="/how-it-works"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  How It Works
                </Link>
              </div>
            </div>

            {/* Warm Lifestyle Photography */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-lg shadow-slate-900/5 aspect-[4/3]">
                <Image
                  src="/images/about-planning.jpg"
                  alt="Calm morning workspace with a monthly budget notebook, brass pen, and warm cup of chai"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-500 text-right">
                Intentional monthly planning — calm, manual, and deliberate.
              </p>
            </div>
          </div>
        </MarketingContainer>
      </section>

      {/* Product Philosophy Grid + Watermelon FluidTabs */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <MarketingContainer>
          <div className="max-w-2xl mb-8 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              What Guides Every Screen Inside Fintrack
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Instead of chasing flashy features, every workflow is shaped around clarity, honest arithmetic, and lasting monthly habits.
            </p>
          </div>

          <AboutPhilosophyLens />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <Card key={pillar.title} className="p-6 sm:p-7 space-y-3.5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200/70 bg-[#ECFDF5] text-[#047857]">
                  {pillar.icon}
                </div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pillar.description}
                </p>
              </Card>
            ))}
          </div>
        </MarketingContainer>
      </section>

      {/* Editorial Principles Deep-Dive (CardSplitAccordion + Clarity Photo + ActivitiesCard) */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200/80">
        <MarketingContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-md aspect-[3/2]">
                <Image
                  src="/images/about-clarity.jpg"
                  alt="Open paper journal with silver pen beside a laptop in warm natural light"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
              </div>

              <AboutDisciplineLog />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Design Rationale
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Why Fintrack Works Differently
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Explore the core product choices that keep Fintrack calm, predictable, and easy to trust every month.
                </p>
              </div>

              <AboutPrinciplesAccordion />

              {/* Honest Boundaries Note */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Built With Focus
                </div>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  Focused on Monthly Cash Flow First
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Today, Fintrack centers on the core personal finance foundation: Monthly Salary Recording, Zero-Based Budgeting, Expense Management, Savings Tracking, and Multi-Period Historical Reports. Broader balance-sheet modules such as Loans, Insurance, and Investments are deliberately kept separate as future additions so your everyday monthly planning stays uncluttered.
                </p>
              </div>
            </div>
          </div>
        </MarketingContainer>
      </section>

      <MarketingCTA />
    </>
  );
}
