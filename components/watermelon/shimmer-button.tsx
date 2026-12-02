'use client';

import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { cn } from '@/lib/utils';

type ShimmerVariant = 'primary' | 'inverse' | 'outline';

const VARIANT_CLASSES: Record<ShimmerVariant, string> = {
  primary:
    'bg-[#047857] text-white shadow-sm hover:bg-[#064E3B] focus-visible:ring-emerald-700',
  inverse:
    'bg-white text-[#064E3B] shadow-sm hover:bg-emerald-50 focus-visible:ring-white focus-visible:ring-offset-emerald-900',
  outline:
    'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:ring-slate-400',
};

const SHIMMER_SWEEP_CLASSES: Record<ShimmerVariant, string> = {
  primary: 'via-white/25',
  inverse: 'via-emerald-500/15',
  outline: 'via-emerald-500/10',
};

export interface ShimmerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ShimmerVariant;
}

/**
 * Watermelon UI Shimmer Button
 * Source: https://ui.watermelon.sh/animated-components/shimmer-button
 */
export function ShimmerButton({
  children,
  className,
  variant = 'primary',
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      className={cn(
        'group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl px-6 text-sm font-semibold transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden',
          SHIMMER_SWEEP_CLASSES[variant],
        )}
      />
    </button>
  );
}

export interface ShimmerLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  variant?: ShimmerVariant;
  ariaLabel?: string;
}

/**
 * Next.js Link styled with the Watermelon UI Shimmer Button hover sweep.
 */
export function ShimmerLink({
  children,
  className,
  variant = 'primary',
  ariaLabel,
  ...linkProps
}: ShimmerLinkProps) {
  return (
    <Link
      aria-label={ariaLabel}
      className={cn(
        'group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl px-6 text-sm font-semibold transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...linkProps}
    >
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden',
          SHIMMER_SWEEP_CLASSES[variant],
        )}
      />
    </Link>
  );
}
