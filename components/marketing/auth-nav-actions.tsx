import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  SESSION_ID_COOKIE,
  validateRequestSession,
} from '@/lib/auth/session';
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
          <Link
            href={dashboardHref}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-emerald-900 shadow-sm hover:bg-emerald-50 transition-colors w-full sm:w-auto focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-900"
          >
            <span>Open Your Dashboard</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <Link
          href="/register"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-emerald-900 shadow-sm hover:bg-emerald-50 transition-colors w-full sm:w-auto focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-900"
        >
          <span>Create Your Free Account</span>
          <ArrowRightIcon size={16} />
        </Link>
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
          <Link
            href={dashboardHref}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
          >
            <span>Go to Dashboard</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200">
        <Link
          href="/register"
          className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
        >
          Get Started
        </Link>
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
        <Link
          href={dashboardHref}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <span>Dashboard</span>
          <ArrowRightIcon size={15} />
        </Link>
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
      <Link
        href="/register"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
      >
        Get Started
      </Link>
    </div>
  );
}

export function GuestAuthFallback({ variant = 'desktop' }: AuthNavActionsProps) {
  if (variant === 'cta') {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <Link
          href="/register"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-emerald-900 shadow-sm hover:bg-emerald-50 transition-colors w-full sm:w-auto"
        >
          <span>Create Your Free Account</span>
          <ArrowRightIcon size={16} />
        </Link>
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
        <Link
          href="/register"
          className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
        >
          Get Started
        </Link>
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
      <Link
        href="/register"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors"
      >
        Get Started
      </Link>
    </div>
  );
}
