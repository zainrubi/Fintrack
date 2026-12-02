import React from 'react';
import Link from 'next/link';
import { FintrackLogo } from '@/components/ui/icons';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 antialiased">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg p-1"
        >
          <FintrackLogo size={36} />
          <div className="flex flex-col text-left">
            <span className="font-bold text-slate-900 tracking-tight text-xl leading-tight">
              Fintrack
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 tracking-wider uppercase">
              Salary &amp; Wealth
            </span>
          </div>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {children}
      </div>
    </div>
  );
}
