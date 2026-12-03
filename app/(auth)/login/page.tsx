'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { loginAction, type ActionResponse } from '@/app/actions/auth';
import { AuthCloudBackground } from '@/components/auth/auth-cloud-background';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EyeIcon, EyeOffIcon } from '@/components/ui/icons';

export default function LoginPage() {
  const [isPending, startTransition] = useTransition();
  const [response, setResponse] = useState<ActionResponse | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await loginAction(null, formData);
      if (res) {
        setResponse(res);
      }
    });
  };

  return (
    <>
      <AuthCloudBackground />

      <div className="relative z-10">
        <Card className="p-6 sm:p-8 bg-white/95 border-[#E2E8F0] shadow-lg shadow-emerald-950/5">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#064E3B]">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Sign in to access your personal financial ledger.
            </p>
          </div>

          {response?.error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-200/80 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 flex items-start gap-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
              <span>{response.error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Address */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                autoFocus
                placeholder="name@example.com"
                disabled={isPending}
                className={`h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400
                  focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all
                  ${
                    response?.fieldErrors?.email
                      ? 'border-rose-300 ring-2 ring-rose-500/20'
                      : 'border-[#E2E8F0]'
                  }`}
              />
              {response?.fieldErrors?.email && (
                <p className="text-xs text-rose-600 font-medium">
                  {response.fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  disabled={isPending}
                  className={`h-11 w-full rounded-lg border bg-white px-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400
                    focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all
                    ${
                      response?.fieldErrors?.password
                        ? 'border-rose-300 ring-2 ring-rose-500/20'
                        : 'border-[#E2E8F0]'
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#047857]"
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
              {response?.fieldErrors?.password && (
                <p className="text-xs text-rose-600 font-medium">
                  {response.fieldErrors.password}
                </p>
              )}
            </div>

            {/* Remember me checkbox */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="rememberMe"
                  className="h-4 w-4 rounded border-slate-300 text-[#047857] focus:ring-[#047857]"
                />
                <span className="text-xs text-[#475569] font-medium">
                  Keep me signed in on this device
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isPending}
                className="w-full bg-[#047857] hover:bg-[#064E3B] active:bg-[#064E3B] focus-visible:ring-[#047857]"
              >
                Sign In to Fintrack
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-[#475569]">
              New to Fintrack?{' '}
              <Link
                href="/register"
                className="font-semibold text-[#047857] hover:text-[#064E3B] transition-colors rounded-xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#047857]"
              >
                Create an Account
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
