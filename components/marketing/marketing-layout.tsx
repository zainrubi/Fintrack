import React from 'react';
import { WatermelonMotionProvider } from '@/components/watermelon';
import { MarketingHeader } from './marketing-header';
import { MarketingFooter } from './marketing-footer';

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <WatermelonMotionProvider>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] antialiased">
        <MarketingHeader />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <MarketingFooter />
      </div>
    </WatermelonMotionProvider>
  );
}
