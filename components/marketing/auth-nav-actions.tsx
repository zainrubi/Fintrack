import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  SESSION_ID_COOKIE,
  validateRequestSession,
} from '@/lib/auth/session';
import { ShimmerLink } from '@/components/watermelon';
import { ArrowRightIcon } from '@/components/ui/icons';

interface AuthNavActionsProps {
  variant?: 'desktop' | 'mobile' | 'cta';
}

export async function AuthNavActions({ variant = 'desktop' }: AuthNavActionsProps) {
  let dashboardHref: string | null = null;

  try {
    const cookieStore = await cookies();
    const hasAccess = Boolean(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);
    const hasRefresh = Boolean(cookieStore.get(REFRESH_TOKEN_COOKIE)?.value);
    const hasSession = Boolean(cookieStore.get(SESSION_ID_COOKIE)?.value);

    if ((hasAccess || hasRefresh) && hasSession) {
      const session = await validateRequestSession();
      if (session) {
        dashboardHref = session.user.isOnboarded ? '/dashboard' : '/onboarding';
      }
    }
  } catch {
    dashboardHref = null;
  }

  if (variant === 'cta') {
    if (dashboardHref) {
      return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <ShimmerLink
            href={dashboardHref}
            variant="inverse"
            className="w-full sm:w-auto"
          >
            <span>Open Your Dashboard</span>
            <ArrowRightIcon size={16} />
          </ShimmerLink>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <ShimmerLink
          href="/register"
          variant="inverse"
          className="w-full sm:w-auto"
        >
          <span>Create Your Free Account</span>
          <ArrowRightIcon size={16} />
        </ShimmerLink>
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-900/40 px-6 text-sm font-semibold text-white hover:bg-emerald-800/60 transition-colors w-full sm:w-auto focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (variant === 'mobile') {
    if (dashboardHref) {
      return (
        <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200">
          <ShimmerLink
            href={dashboardHref}
            variant="primary"
            className="h-11 w-full rounded-lg px-4"
          >
            <span>Go to Dashboard</span>
            <ArrowRightIcon size={16} />
          </ShimmerLink>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200">
        <ShimmerLink
          href="/register"
          variant="primary"
          className="h-11 w-full rounded-lg px-4"
        >
          Get Started
        </ShimmerLink>
        <Link
          href="/login"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // Desktop default
  if (dashboardHref) {
    return (
      <div className="flex items-center gap-3">
        <ShimmerLink
          href={dashboardHref}
          variant="primary"
          className="h-10 rounded-lg px-4"
        >
          <span>Dashboard</span>
          <ArrowRightIcon size={15} />
        </ShimmerLink>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className="inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        Sign In
      </Link>
      <ShimmerLink
        href="/register"
        variant="primary"
        className="h-10 rounded-lg px-4"
      >
        Get Started
      </ShimmerLink>
    </div>
  );
}

export function GuestAuthFallback({ variant = 'desktop' }: AuthNavActionsProps) {
  if (variant === 'cta') {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <ShimmerLink
          href="/register"
          variant="inverse"
          className="w-full sm:w-auto"
        >
          <span>Create Your Free Account</span>
          <ArrowRightIcon size={16} />
        </ShimmerLink>
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-900/40 px-6 text-sm font-semibold text-white hover:bg-emerald-800/60 transition-colors w-full sm:w-auto"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (variant === 'mobile') {
    return (
      <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200">
        <ShimmerLink
          href="/register"
          variant="primary"
          className="h-11 w-full rounded-lg px-4"
        >
          Get Started
        </ShimmerLink>
        <Link
          href="/login"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className="inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
      >
        Sign In
      </Link>
      <ShimmerLink
        href="/register"
        variant="primary"
        className="h-10 rounded-lg px-4"
      >
        Get Started
      </ShimmerLink>
    </div>
  );
}
