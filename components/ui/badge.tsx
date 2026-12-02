import React from 'react';

export type BadgeVariant =
  | 'brand'
  | 'default'
  | 'neutral'
  | 'slate'
  | 'fixed'
  | 'variable'
  | 'warning'
  | 'budget'
  | 'danger'
  | 'success';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const BADGE_VARIANTS: Record<BadgeVariant, { container: string; dot: string }> = {
  brand: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200/60',
    dot: 'bg-emerald-600',
  },
  default: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200/60',
    dot: 'bg-emerald-600',
  },
  neutral: {
    container: 'bg-slate-100 text-slate-700 border-slate-200/80',
    dot: 'bg-slate-500',
  },
  slate: {
    container: 'bg-slate-100 text-slate-700 border-slate-200/80',
    dot: 'bg-slate-500',
  },
  fixed: {
    container: 'bg-slate-100 text-slate-700 border-slate-200/80',
    dot: 'bg-slate-500',
  },
  variable: {
    container: 'bg-rose-50 text-rose-700 border-rose-200/60',
    dot: 'bg-rose-500',
  },
  warning: {
    container: 'bg-amber-50 text-amber-800 border-amber-200/60',
    dot: 'bg-amber-500',
  },
  budget: {
    container: 'bg-indigo-50 text-indigo-800 border-indigo-200/60',
    dot: 'bg-indigo-500',
  },
  danger: {
    container: 'bg-rose-50 text-rose-800 border-rose-200/80',
    dot: 'bg-rose-600',
  },
  success: {
    container: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    dot: 'bg-emerald-500',
  },
};

const BADGE_SIZES: Record<BadgeSize, string> = {
  sm: 'text-[11px] px-2 py-0.5 gap-1.5',
  md: 'text-xs px-2.5 py-1 gap-1.5',
};

export function Badge({
  className = '',
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const styles = BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.default;

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border tracking-wide select-none
        ${styles.container}
        ${BADGE_SIZES[size]}
        ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${styles.dot}`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
