import React from 'react';
import Link from 'next/link';
import { FintrackLogo } from '@/components/ui/icons';
import { MarketingContainer } from './marketing-container';

const COPYRIGHT_YEAR = 2026;

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <MarketingContainer className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg"
            >
              <FintrackLogo size={30} />
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Fintrack
              </span>
            </Link>
            <p className="text-sm font-semibold text-emerald-800">
              Take Control of Every Rupee.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              A manual personal finance workspace for recording monthly primary salary, planning zero-based budgets, tracking expenses, and building dedicated savings.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Product
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/features"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Column */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-slate-600 hover:text-emerald-800 transition-colors font-medium"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Discipline Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ledger Principles
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                <span>Calendar-month Financial Periods</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                <span>Manual entry without bank feeds</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                <span>Planned budgets separate from actuals</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                <span>Non-expense savings accounting</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {COPYRIGHT_YEAR} Fintrack. Manual personal finance management built around monthly salary clarity.
          </p>
          <p className="text-slate-400">
            Default currency: PKR · No automatic bank syncing
          </p>
        </div>
      </MarketingContainer>
    </footer>
  );
}
