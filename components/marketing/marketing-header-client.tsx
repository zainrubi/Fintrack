'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FintrackLogo, MenuIcon, XIcon } from '@/components/ui/icons';
import { MarketingContainer } from './marketing-container';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/features' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About', href: '/about' },
] as const;

interface MarketingHeaderClientProps {
  desktopAuthSlot: React.ReactNode;
  mobileAuthSlot: React.ReactNode;
}

export function MarketingHeaderClient({
  desktopAuthSlot,
  mobileAuthSlot,
}: MarketingHeaderClientProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }

    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <MarketingContainer>
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Left: Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg py-1 pr-2 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <FintrackLogo size={32} />
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-slate-900 leading-none">
                  Fintrack
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 mt-0.5">
                  Salary &amp; Wealth
                </span>
              </div>
            </Link>

            {/* Center: Desktop Navigation Links */}
            <nav
              aria-label="Primary marketing navigation"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Desktop Auth Actions & Mobile Menu Button */}
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center">
                {desktopAuthSlot}
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="marketing-mobile-menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <MenuIcon size={20} />
              </button>
            </div>
          </div>
        </MarketingContainer>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="marketing-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 md:hidden"
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          />

          {/* Slide-over panel */}
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl border-l border-slate-200 z-10">
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <FintrackLogo size={28} />
                <span className="font-bold text-slate-900 tracking-tight text-base">
                  Fintrack
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <XIcon size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col justify-between">
              <nav aria-label="Mobile marketing links" className="space-y-1.5">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? pathname === '/'
                      : pathname === link.href || pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div onClick={() => setMobileMenuOpen(false)}>
                {mobileAuthSlot}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
