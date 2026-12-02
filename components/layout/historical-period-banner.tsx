'use client';

import React from 'react';
import { useFinancialPeriod } from '@/components/providers/period-provider';

/**
 * Neutral Historical Period Indicator Banner (Approved Decision 3.2-2).
 * Renders below the sticky header when viewing any historical Financial Period.
 * Avoids alarming amber/red cues, which are reserved exclusively for excess outflows.
 */
export function HistoricalPeriodBanner() {
  const { isHistorical, periodName } = useFinancialPeriod();

  if (!isHistorical) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 rounded-xl border border-slate-200 bg-slate-100/90 px-4 py-3 text-xs text-slate-700 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-semibold text-[11px] shrink-0">
          Historical Period
        </span>
        <span className="font-semibold text-slate-900">{periodName}</span>
      </div>

      <p className="text-slate-600 text-xs">
        You are viewing records for {periodName}. Any edits will update this month&apos;s ledger and recompute relevant aggregate reports. Records remain fully editable.
      </p>
    </div>
  );
}
