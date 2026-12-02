'use client';

import React, { createContext, useContext, useMemo, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  formatPeriodName,
  getCurrentCalendarPeriod,
  parseFinancialPeriod,
  type ParsedFinancialPeriod,
} from '@/lib/utils/period';

export interface FinancialPeriodContextValue extends ParsedFinancialPeriod {
  periodName: string;
  setPeriod: (newPeriod: string) => void;
  buildPeriodHref: (path: string) => string;
}

const FinancialPeriodContext = createContext<FinancialPeriodContextValue | null>(null);

function PeriodProviderInner({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawPeriod = searchParams.get('period');
  const parsed = useMemo(() => parseFinancialPeriod(rawPeriod), [rawPeriod]);
  const periodName = useMemo(
    () => formatPeriodName(parsed.month, parsed.year),
    [parsed.month, parsed.year]
  );

  const setPeriod = (newPeriod: string) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('period', newPeriod);
    router.push(`${pathname}?${currentParams.toString()}`);
  };

  const buildPeriodHref = (path: string) => {
    return `${path}?period=${parsed.periodString}`;
  };

  const contextValue: FinancialPeriodContextValue = {
    ...parsed,
    periodName,
    setPeriod,
    buildPeriodHref,
  };

  return (
    <FinancialPeriodContext.Provider value={contextValue}>
      {children}
    </FinancialPeriodContext.Provider>
  );
}

/**
 * Fallback provider when searchParams are loading during SSR.
 */
function PeriodProviderFallback({ children }: { children: React.ReactNode }) {
  const current = getCurrentCalendarPeriod();
  const periodName = formatPeriodName(current.month, current.year);

  const fallbackValue: FinancialPeriodContextValue = {
    year: current.year,
    month: current.month,
    periodString: current.periodString,
    isHistorical: false,
    periodName,
    setPeriod: () => {},
    buildPeriodHref: (path) => `${path}?period=${current.periodString}`,
  };

  return (
    <FinancialPeriodContext.Provider value={fallbackValue}>
      {children}
    </FinancialPeriodContext.Provider>
  );
}

export function PeriodProvider({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PeriodProviderFallback>{children}</PeriodProviderFallback>}>
      <PeriodProviderInner>{children}</PeriodProviderInner>
    </Suspense>
  );
}

export function useFinancialPeriod(): FinancialPeriodContextValue {
  const context = useContext(FinancialPeriodContext);
  if (!context) {
    throw new Error('useFinancialPeriod must be used within a PeriodProvider.');
  }
  return context;
}
