'use client';

import React, { forwardRef, useId } from 'react';

export interface MonetaryInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: string | number;
  onValueChange?: (value: string) => void;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  currency?: string;
  label?: string;
  helperText?: string;
  errorMessage?: string;
  hasError?: boolean;
  maxDecimals?: number;
  allowNegative?: boolean;
}

/**
 * MonetaryInput provides accessible, formatted currency input for financial entries.
 * Enforces decimal input ergonomics (numeric keyboard on mobile, maximum 2 decimal places,
 * rejection of non-numeric characters).
 * Calculations remain strictly separated from this UI presentation layer.
 */
export const MonetaryInput = forwardRef<HTMLInputElement, MonetaryInputProps>(
  (
    {
      value = '',
      onValueChange,
      onChange,
      currency = 'PKR',
      label,
      helperText,
      errorMessage,
      hasError = false,
      maxDecimals = 2,
      allowNegative = false,
      id,
      className = '',
      placeholder = '0.00',
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const isError = hasError || Boolean(errorMessage);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;

      // Allow empty string to permit clearing
      if (raw === '') {
        onValueChange?.('');
        onChange?.(e);
        return;
      }

      // Sanitize input: allow digits, optional single decimal point, and optional leading minus if permitted
      const regexPattern = allowNegative
        ? /^-?\d*(\.\d*)?$/
        : /^\d*(\.\d*)?$/;

      if (!regexPattern.test(raw)) {
        // Disallow invalid characters
        return;
      }

      // Guard against sub-cent precision exceeding maxDecimals
      if (raw.includes('.')) {
        const parts = raw.split('.');
        if (parts[1] && parts[1].length > maxDecimals) {
          return;
        }
      }

      onValueChange?.(raw);
      onChange?.(e);
    };

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
          >
            {label}
            {required && <span className="text-rose-500 ml-1" aria-hidden="true">*</span>}
          </label>
        )}

        <div
          className={`relative flex items-center rounded-lg border bg-white shadow-2xs transition-all overflow-hidden
            ${
              isError
                ? 'border-rose-300 ring-2 ring-rose-500/20'
                : 'border-slate-300 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20'
            }
            ${disabled ? 'bg-slate-50 opacity-60 cursor-not-allowed' : ''}
          `}
        >
          {/* Static Currency Prefix Badge */}
          <div
            className="flex items-center justify-center bg-slate-100 border-r border-slate-200 px-3.5 text-xs font-bold text-slate-600 select-none shrink-0 h-11"
            aria-hidden="true"
          >
            {currency}
          </div>

          {/* Decimal Numeric Input */}
          <input
            ref={ref}
            id={inputId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={handleInputChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            aria-invalid={isError ? 'true' : 'false'}
            aria-describedby={
              errorMessage ? errorId : helperText ? helperId : undefined
            }
            className={`h-11 w-full bg-transparent px-3.5 font-mono text-base font-semibold text-slate-900 placeholder:text-slate-400
              focus:outline-hidden disabled:cursor-not-allowed text-left
              ${className}`}
            {...props}
          />
        </div>

        {errorMessage && (
          <p id={errorId} className="text-xs text-rose-600 font-medium" role="alert">
            {errorMessage}
          </p>
        )}

        {helperText && !errorMessage && (
          <p id={helperId} className="text-xs text-slate-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

MonetaryInput.displayName = 'MonetaryInput';
