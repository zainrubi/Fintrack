'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { registerAction, type ActionResponse } from '@/app/actions/auth';
import { AuthCloudBackground } from '@/components/auth/auth-cloud-background';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EyeIcon, EyeOffIcon } from '@/components/ui/icons';

export default function RegisterPage() {
  const [isPending, startTransition] = useTransition();
  const [response, setResponse] = useState<ActionResponse | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Live password criteria checking
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await registerAction(null, formData);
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
              Create your account
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Start your salary-first financial discipline.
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
            {/* Full Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                autoFocus
                placeholder="Zain Raza"
                disabled={isPending}
                className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all"
              />
              {response?.fieldErrors?.name && (
                <p className="text-xs text-rose-600 font-medium">
                  {response.fieldErrors.name}
                </p>
              )}
            </div>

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
                placeholder="zain@example.com"
                disabled={isPending}
                className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all"
              />
              {response?.fieldErrors?.email && (
                <p className="text-xs text-rose-600 font-medium">
                  {response.fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  disabled={isPending}
                  className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all"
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

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                disabled={isPending}
                className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#047857] focus:border-transparent transition-all"
              />
              {response?.fieldErrors?.confirmPassword && (
                <p className="text-xs text-rose-600 font-medium">
                  {response.fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Live Criteria Indicators */}
            <div className="pt-1 pb-1">
              <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-[#475569]">
                <div
                  className={`flex items-center gap-1.5 ${
                    hasMinLength ? 'text-[#047857] font-semibold' : ''
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hasMinLength ? 'bg-[#047857]' : 'bg-slate-300'
                    }`}
                  />
                  8+ characters
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasUppercase ? 'text-[#047857] font-semibold' : ''
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hasUppercase ? 'bg-[#047857]' : 'bg-slate-300'
                    }`}
                  />
                  Uppercase letter
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasNumber ? 'text-[#047857] font-semibold' : ''
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hasNumber ? 'bg-[#047857]' : 'bg-slate-300'
                    }`}
                  />
                  Number (0-9)
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    isMatch ? 'text-[#047857] font-semibold' : ''
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isMatch ? 'bg-[#047857]' : 'bg-slate-300'
                    }`}
                  />
                  Passwords match
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isPending}
                className="w-full bg-[#047857] hover:bg-[#064E3B] active:bg-[#064E3B] focus-visible:ring-[#047857]"
              >
                Create Account
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-[#475569]">
              Already registered?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#047857] hover:text-[#064E3B] transition-colors rounded-xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#047857]"
              >
                Sign In
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
