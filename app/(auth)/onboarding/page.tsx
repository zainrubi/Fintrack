import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { validateRequestSession } from '@/lib/auth/session';
import { OnboardingForm } from '@/components/auth/onboarding-form';

async function ProtectedOnboardingGate() {
  const sessionResult = await validateRequestSession();

  if (!sessionResult) {
    redirect('/login');
  }

  if (sessionResult.user.isOnboarded) {
    redirect('/dashboard');
  }

  return <OnboardingForm />;
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading profile setup...
        </div>
      }
    >
      <ProtectedOnboardingGate />
    </Suspense>
  );
}
