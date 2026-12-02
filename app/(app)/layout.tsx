import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { validateRequestSession } from '@/lib/auth/session';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionResult = await validateRequestSession();

  if (!sessionResult) {
    redirect('/login');
  }

  if (!sessionResult.user.isOnboarded) {
    redirect('/onboarding');
  }

  return (
    <AppShell
      userName={sessionResult.user.name}
      userEmail={sessionResult.user.email}
      currency={sessionResult.user.currency}
    >
      {children}
    </AppShell>
  );
}
