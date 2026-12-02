import React, { Suspense } from 'react';
import { AuthNavActions, GuestAuthFallback } from './auth-nav-actions';
import { MarketingContainer } from './marketing-container';

export interface MarketingCTAProps {
  title?: string;
  description?: string;
}

export function MarketingCTA({
  title = 'Start Building Better Financial Habits.',
  description = 'Select your financial month, record your primary salary, and give every rupee a clear job before the month slips away.',
}: MarketingCTAProps) {
  return (
    <section className="py-16 sm:py-20">
      <MarketingContainer>
        <div className="relative overflow-hidden rounded-3xl bg-[#064E3B] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 text-center shadow-lg">
          {/* Subtle architectural grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative mx-auto max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900/60 px-3.5 py-1 text-xs font-semibold text-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Ready when your next salary cycle begins
            </span>

            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              {title}
            </h2>

            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-xl mx-auto">
              {description}
            </p>

            <div className="pt-2">
              <Suspense fallback={<GuestAuthFallback variant="cta" />}>
                <AuthNavActions variant="cta" />
              </Suspense>
            </div>
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}
