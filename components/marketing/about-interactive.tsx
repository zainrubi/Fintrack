'use client';

import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Layers,
  PiggyBank,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  ActivitiesCard,
  CardSplitAccordion,
  FluidTabs,
  type AccordionItemData,
} from '@/components/watermelon';

export function AboutPhilosophyLens() {
  const [selected, setSelected] = useState('manual');

  const notes: Record<string, string> = {
    manual:
      'Every rupee is logged intentionally by you—eliminating broken bank feeds, duplicate transactions, and unexplained balance shifts.',
    separation:
      'Forward-looking budget plans help you decide ahead of time, while actual logged expenses and savings govern your remaining estimate.',
    cycles:
      'Every calendar month stands independently, letting you adjust past months without ever scrambling current figures.',
  };

  return (
    <div className="space-y-3 mb-8">
      <FluidTabs
        activeId={selected}
        onChange={setSelected}
        tabs={[
          { id: 'manual', label: 'Manual Control', icon: <CheckCircle2 size={15} /> },
          { id: 'separation', label: 'Plans vs Actuals', icon: <Layers size={15} /> },
          { id: 'cycles', label: 'Monthly Cycles', icon: <Calendar size={15} /> },
        ]}
      />
      <p className="text-sm text-slate-700 rounded-xl border border-emerald-200/70 bg-white px-4 py-3 shadow-2xs">
        {notes[selected]}
      </p>
    </div>
  );
}

const ABOUT_FAQ_ITEMS: AccordionItemData[] = [
  {
    id: 1,
    title: 'Why manual entry instead of automatic bank linking?',
    icon: <ShieldCheck size={16} />,
    content:
      'Automatic bank syncing often introduces broken connections, uncategorized noise, and confusing pending balances. Manual entry keeps you directly aware of every rupee and ensures your ledger reflects only deliberate entries.',
  },
  {
    id: 2,
    title: 'Why keep Zero-Based Budget plans separate from actuals?',
    icon: <Layers size={16} />,
    content:
      'Planning PKR 55,000 for expenses and PKR 25,000 for savings does not spend that money yet. Separating plans from actual outflows ensures Recorded Salary Remaining (Estimate) always reflects real activity.',
  },
  {
    id: 3,
    title: 'Why are savings never counted as expenses?',
    icon: <PiggyBank size={16} />,
    content:
      'Moving money toward an emergency reserve or savings goal builds personal wealth—it is not consumed spending. Fintrack subtracts savings from remaining salary while keeping expense totals strictly honest.',
  },
  {
    id: 4,
    title: 'Why does each calendar month stand alone?',
    icon: <Calendar size={16} />,
    content:
      'Salaried households budget around monthly pay cycles. Keeping each Financial Period isolated lets you revisit or refine a past month at any time without disturbing neighboring periods.',
  },
];

export function AboutPrinciplesAccordion() {
  return <CardSplitAccordion items={ABOUT_FAQ_ITEMS} defaultOpenId={1} />;
}

export function AboutDisciplineLog() {
  return (
    <ActivitiesCard
      defaultOpen
      headerIcon={<Target size={20} />}
      title="Calm Monthly Discipline"
      subtitle="How Fintrack keeps personal finances transparent"
      activities={[
        {
          icon: <CheckCircle2 size={17} />,
          title: 'Single Primary Salary',
          desc: 'Clear monthly anchor before outflows begin',
          time: 'Period Start',
        },
        {
          icon: <Layers size={17} />,
          title: 'Zero-Based Envelopes',
          desc: 'Plans stay separate from actual cash flow',
          time: 'Forward Plan',
        },
        {
          icon: <PiggyBank size={17} />,
          title: 'Dedicated Savings Reserve',
          desc: 'Tracked separately from expense totals',
          time: 'Wealth Goal',
        },
      ]}
    />
  );
}
