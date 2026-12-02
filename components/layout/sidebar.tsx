'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFinancialPeriod } from '@/components/providers/period-provider';
import {
  BarChart3Icon,
  CalculatorIcon,
  CreditCardIcon,
  FintrackLogo,
  LayoutDashboardIcon,
  PiggyBankIcon,
  ReceiptIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  WalletIcon,
  XIcon,
} from '@/components/ui/icons';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
  isPostMvp?: boolean;
}

// Group 1: Monthly Cash Flow & Budgeting (MVP Core)
export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboardIcon },
  { name: 'Salary', href: '/salary', icon: WalletIcon },
  { name: 'Budget', href: '/budget', icon: CalculatorIcon },
  { name: 'Expenses', href: '/expenses', icon: ReceiptIcon },
  { name: 'Savings', href: '/savings', icon: PiggyBankIcon },
] as const;

// Group 2: Analysis & Configuration
export const SECONDARY_NAV_ITEMS: readonly NavItem[] = [
  { name: 'Reports', href: '/reports', icon: BarChart3Icon },
  { name: 'Settings', href: '/settings', icon: SettingsIcon },
] as const;

// Group 3: Balance Sheet Commitments (Post-MVP Staged)
export const POST_MVP_ITEMS: readonly NavItem[] = [
  { name: 'Loans', href: '/loans', icon: CreditCardIcon, badge: 'Later', isPostMvp: true },
  { name: 'Insurance', href: '/insurance', icon: ShieldCheckIcon, badge: 'Later', isPostMvp: true },
  { name: 'Investments', href: '/investments', icon: TrendingUpIcon, badge: 'Later', isPostMvp: true },
] as const;

interface SidebarProps {
  onCloseMobile?: () => void;
  isMobile?: boolean;
}

export function Sidebar({ onCloseMobile, isMobile = false }: SidebarProps) {
  const pathname = usePathname();
  const { buildPeriodHref } = useFinancialPeriod();

  return (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 antialiased">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <Link
          href={buildPeriodHref('/dashboard')}
          onClick={onCloseMobile}
          className="flex items-center gap-3 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg py-1 px-1"
        >
          <FintrackLogo size={32} />
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 tracking-tight text-lg leading-tight">
              Fintrack
            </span>
            <span className="text-[11px] font-semibold text-emerald-700 tracking-wide uppercase">
              Salary &amp; Wealth
            </span>
          </div>
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <XIcon size={20} />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6">
        {/* GROUP 1: MVP Core Workflow */}
        <div>
          <div className="px-3 pb-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Financial Management
          </div>
          <nav className="space-y-1" aria-label="Main Financial Workflow">
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={buildPeriodHref(item.href)}
                  onClick={onCloseMobile}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600`}
                >
                  <Icon
                    size={19}
                    className={`transition-colors shrink-0 ${
                      isActive
                        ? 'text-emerald-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* GROUP 2: Analysis & Configuration */}
        <div>
          <div className="px-3 pb-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Analysis &amp; Config
          </div>
          <nav className="space-y-1" aria-label="Analysis and Configuration">
            {SECONDARY_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={buildPeriodHref(item.href)}
                  onClick={onCloseMobile}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600`}
                >
                  <Icon
                    size={19}
                    className={`transition-colors shrink-0 ${
                      isActive
                        ? 'text-emerald-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* GROUP 3: Balance Sheet Commitments (Post-MVP Staged) */}
        <div>
          <div className="px-3 pb-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Commitments (Later)
          </div>
          <nav className="space-y-1" aria-label="Post-MVP Balance Sheet Commitments">
            {POST_MVP_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={buildPeriodHref(item.href)}
                  onClick={onCloseMobile}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  } focus:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={19}
                      className="text-slate-400 group-hover:text-slate-600 shrink-0"
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="border-t border-slate-100 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 border border-slate-200/80">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white shadow-2xs">
            FT
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold text-slate-800 truncate">
              Personal Ledger
            </span>
            <span className="text-[10px] font-medium text-slate-500 truncate">
              PKR · Salary-First
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
