import { PageHeader } from '@/components/layout/page-header';
import { PlaceholderCard } from '@/components/ui/placeholder-card';
import { CalculatorIcon } from '@/components/ui/icons';

export default function BudgetPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Zero-Based Budget"
        description="Plan category envelopes for the active Financial Period and balance against the Unallocated Budget Pool."
        badge="Planning"
      />

      <PlaceholderCard
        icon={CalculatorIcon}
        title="Zero-Based Budget Allocation"
        description="Assign every rupee of recorded primary salary to planned category envelopes until Unallocated Budget Pool equals zero."
        bullets={[
          'Fixed living cost envelope planning',
          'Savings goals allocation envelopes',
          'Variable lifestyle spending caps',
          'Real-time ZBB Equalizer calculation',
        ]}
      />
    </div>
  );
}
