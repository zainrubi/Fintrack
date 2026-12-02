'use client';

import React, { useState, useTransition } from 'react';
import { onboardingAction, type ActionResponse } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MonetaryInput } from '@/components/ui/monetary-input';

interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR' },
];

const CUSHION_OPTIONS = [
  { months: 3, label: '3 Months' },
  { months: 6, label: '6 Months (Recommended)' },
  { months: 9, label: '9 Months' },
  { months: 12, label: '12 Months' },
];

export function OnboardingForm() {
  const [isPending, startTransition] = useTransition();
  const [response, setResponse] = useState<ActionResponse | null>(null);

  const [selectedCurrency, setSelectedCurrency] = useState('PKR');
  const [selectedCushion, setSelectedCushion] = useState(6);
  const [targetIncome, setTargetIncome] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('currency', selectedCurrency);
    formData.set('emergencyFundMonths', String(selectedCushion));
    formData.set('targetIncome', targetIncome);

    startTransition(async () => {
      const res = await onboardingAction(null, formData);
      if (res) {
        setResponse(res);
      }
    });
  };

  const handleSkip = () => {
    const formData = new FormData();
    formData.set('currency', selectedCurrency);
    formData.set('emergencyFundMonths', '6');

    startTransition(async () => {
      const res = await onboardingAction(null, formData);
      if (res) {
        setResponse(res);
      }
    });
  };

  return (
    <Card className="p-6 sm:p-8 shadow-xs border-slate-200/90 max-w-xl mx-auto">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/60 mb-3">
          Step 1 of 1 · Initial Setup
        </span>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Configure Your Financial Profile
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Establish foundational ledger preferences. You can adjust these later in Settings.
        </p>
      </div>

      {response?.error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200/80 bg-rose-50 p-3.5 text-xs font-medium text-rose-800"
        >
          {response.error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Base Currency Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            1. Select Base Currency (Mandatory)
          </label>
          <p className="text-xs text-slate-500">
            Preconfigured for Pakistani Rupee (PKR). Defines display symbols across all views.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {CURRENCY_OPTIONS.map((cur) => {
              const isSelected = selectedCurrency === cur.code;
              return (
                <button
                  key={cur.code}
                  type="button"
                  onClick={() => setSelectedCurrency(cur.code)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between
                    ${
                      isSelected
                        ? 'border-2 border-emerald-600 bg-emerald-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-sm text-slate-900">
                      {cur.code}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      {cur.symbol}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 truncate">
                    {cur.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Target Monthly Income */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            2. Target Monthly Income (Optional Reference)
          </label>
          <p className="text-xs text-slate-500">
            A reference benchmark to guide monthly savings rate goals.
          </p>
          <MonetaryInput
            currency={selectedCurrency}
            value={targetIncome}
            onValueChange={setTargetIncome}
            placeholder="300,000.00"
            disabled={isPending}
          />
        </div>

        {/* Emergency Fund Cushion Horizon */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            3. Emergency Fund Cushion Target (Optional)
          </label>
          <p className="text-xs text-slate-500">
            Target number of months of fixed living overhead to reserve.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {CUSHION_OPTIONS.map((opt) => {
              const isSelected = selectedCushion === opt.months;
              return (
                <button
                  key={opt.months}
                  type="button"
                  onClick={() => setSelectedCushion(opt.months)}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-all text-center
                    ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isPending}
            className="w-full sm:w-auto sm:flex-1"
          >
            Launch Workspace
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={handleSkip}
            disabled={isPending}
            className="w-full sm:w-auto"
          >
            Skip optional targets
          </Button>
        </div>
      </form>
    </Card>
  );
}
