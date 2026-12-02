import React from 'react';
import { Card } from '@/components/ui/card';
import { HoverLiftCard } from './motion-primitives';

export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  highlights?: string[];
  accent?: 'emerald' | 'indigo' | 'rose' | 'slate';
  className?: string;
}

const ACCENT_ICON_STYLES: Record<NonNullable<FeatureCardProps['accent']>, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/60',
  slate: 'bg-slate-100 text-slate-700 border-slate-200/80',
};

export function FeatureCard({
  icon,
  title,
  description,
  highlights,
  accent = 'emerald',
  className = '',
}: FeatureCardProps) {
  return (
    <HoverLiftCard className="h-full">
      <Card
        className={`h-full p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300/90 hover:shadow-md transition-all duration-200 ${className}`}
      >
        <div>
          <div
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${ACCENT_ICON_STYLES[accent]} mb-5`}
          >
            {icon}
          </div>
          <h3 className="text-lg font-bold tracking-tight text-slate-900">
            {title}
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {description}
          </p>
        </div>

        {highlights && highlights.length > 0 && (
          <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs font-medium text-slate-600"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </HoverLiftCard>
  );
}
