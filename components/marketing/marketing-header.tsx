import React, { Suspense } from 'react';
import { AuthNavActions, GuestAuthFallback } from './auth-nav-actions';
import { MarketingHeaderClient } from './marketing-header-client';

export function MarketingHeader() {
  return (
    <MarketingHeaderClient
      desktopAuthSlot={
        <Suspense fallback={<GuestAuthFallback variant="desktop" />}>
          <AuthNavActions variant="desktop" />
        </Suspense>
      }
      mobileAuthSlot={
        <Suspense fallback={<GuestAuthFallback variant="mobile" />}>
          <AuthNavActions variant="mobile" />
        </Suspense>
      }
    />
  );
}
