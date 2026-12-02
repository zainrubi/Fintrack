'use client';

import { usePathname } from 'next/navigation';
import { MenuIcon } from '@/components/ui/icons';
import { FinancialPeriodSelector } from './financial-period-selector';
import { UserMenu } from './user-menu';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  userName?: string | null;
  userEmail?: string | null;
  currency?: string;
}

const ROUTE_TITLES: Record<string, { title: string; category: string }> = {
  '/dashboard': { title: 'Dashboard', category: 'Overview' },
  '/salary': { title: 'Salary & Period Activation', category: 'Income' },
  '/budget': { title: 'Zero-Based Budget', category: 'Planning' },
  '/expenses': { title: 'Expense Tracker', category: 'Outflows' },
  '/savings': { title: 'Savings & Reserves', category: 'Security' },
  '/investments': { title: 'Investments', category: 'Commitments' },
  '/insurance': { title: 'Insurance Policies', category: 'Commitments' },
  '/loans': { title: 'Loans & Liabilities', category: 'Commitments' },
  '/reports': { title: 'Financial Reports', category: 'Analytics' },
  '/settings': { title: 'Preferences & Settings', category: 'Configuration' },
};

export function Header({
  onOpenMobileMenu,
  userName = 'User',
  userEmail,
  currency = 'PKR',
}: HeaderProps) {
  const pathname = usePathname();
  const current = ROUTE_TITLES[pathname] ?? {
    title: 'Financial Management',
    category: 'Fintrack',
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
      {/* Left: Mobile Toggle & Page Title / Breadcrumb */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 md:hidden focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 shrink-0"
        >
          <MenuIcon size={20} />
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 truncate">
            <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
              {current.category}
            </span>
            <span className="text-xs text-slate-300 hidden sm:inline">/</span>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
              {current.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Authoritative Financial Period Selector & User Profile Menu */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* The Global Financial Period Selector Dropdown */}
        <FinancialPeriodSelector />

        {/* User Profile & Session Menu */}
        <div className="flex items-center pl-1 sm:pl-2 border-l border-slate-200">
          <UserMenu
            userName={userName}
            userEmail={userEmail}
            currency={currency}
          />
        </div>
      </div>
    </header>
  );
}
