'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useFinancialPeriod } from '@/components/providers/period-provider';
import { formatPeriodName, getCurrentCalendarPeriod } from '@/lib/utils/period';
import { ChevronDownIcon } from '@/components/ui/icons';

/**
 * Generates the list of the last 6 months for quick switching in the dropdown.
 */
function getRecentPeriodsList(): Array<{ periodString: string; label: string; isCurrent: boolean }> {
  const current = getCurrentCalendarPeriod();
  const list: Array<{ periodString: string; label: string; isCurrent: boolean }> = [];

  for (let i = 0; i < 6; i++) {
    const d = new Date(current.year, current.month - 1 - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const monthStr = month < 10 ? `0${month}` : `${month}`;
    const periodString = `${year}-${monthStr}`;

    list.push({
      periodString,
      label: formatPeriodName(month, year),
      isCurrent: i === 0,
    });
  }

  return list;
}

/**
 * Authoritative Financial Period Selector dropdown component.
 * Displays active selected month, historical months, and link to activate a new period.
 */
export function FinancialPeriodSelector() {
  const { periodString, periodName, setPeriod, isHistorical } = useFinancialPeriod();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const periodsList = getRecentPeriodsList();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectPeriod = (newPeriod: string) => {
    setPeriod(newPeriod);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Dropdown Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-600 select-none
          ${
            isHistorical
              ? 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
              : 'border-emerald-200/80 bg-emerald-50 text-emerald-900 hover:bg-emerald-100/70'
          }`}
      >
        <span className="text-slate-500 font-medium hidden sm:inline">
          Financial Period:
        </span>
        <span className="font-bold text-slate-900">{periodName}</span>
        <ChevronDownIcon
          size={14}
          className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 z-50 focus:outline-hidden animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Select Financial Period
          </div>

          <div className="space-y-0.5">
            {periodsList.map((item) => {
              const isSelected = item.periodString === periodString;
              return (
                <button
                  key={item.periodString}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelectPeriod(item.periodString)}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-left font-medium transition-colors
                    ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-900 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected
                          ? 'bg-emerald-600'
                          : item.isCurrent
                          ? 'bg-slate-400'
                          : 'bg-slate-200'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.isCurrent && (
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">
                      Current
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="my-1.5 border-t border-slate-100" />

          {/* Direct link to activate a new period */}
          <Link
            href="/salary"
            onClick={() => setIsOpen(false)}
            role="menuitem"
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
          >
            <span>+</span>
            <span>Activate New Period</span>
          </Link>
        </div>
      )}
    </div>
  );
}
