import { z } from 'zod';

/**
 * Maximum safe currency representation limit in major units (90 trillion).
 * Ensures minor-unit scaling (x100) remains within JavaScript Number.MAX_SAFE_INTEGER (9,007,199,254,740,991).
 */
export const MAX_SAFE_CURRENCY_AMOUNT = 90_000_000_000_000;

/**
 * Validates that a numeric monetary amount has no more than 2 decimal places.
 * Protects against sub-cent floating-point precision loss.
 */
export function isValidMoneyPrecision(val: number): boolean {
  if (!Number.isFinite(val)) return false;
  const str = val.toString();
  if (!str.includes('.')) return true;
  const fraction = str.split('.')[1];
  return fraction.length <= 2 || Math.abs(Math.round(val * 100) - val * 100) <= 1e-6;
}

/**
 * Positive monetary amount (> 0) bounded by MAX_SAFE_CURRENCY_AMOUNT and max 2 decimal places.
 * Used for actual expenses, savings contributions, and salary entries.
 */
export const positiveMoneySchema = z
  .number({
    error: 'Amount must be a numeric value',
  })
  .finite('Amount must be a finite number')
  .positive('Amount must be greater than zero')
  .max(
    MAX_SAFE_CURRENCY_AMOUNT,
    `Amount cannot exceed ${MAX_SAFE_CURRENCY_AMOUNT.toLocaleString()} (90 trillion)`
  )
  .refine(isValidMoneyPrecision, {
    message: 'Amount cannot have fractional sub-cent precision (maximum 2 decimal places)',
  });

/**
 * Non-negative monetary amount (>= 0) bounded by MAX_SAFE_CURRENCY_AMOUNT and max 2 decimal places.
 * Used for forward-looking budget allocations and financial envelopes where $0 is valid.
 */
export const nonNegativeMoneySchema = z
  .number({
    error: 'Amount must be a numeric value',
  })
  .finite('Amount must be a finite number')
  .min(0, 'Amount cannot be negative')
  .max(
    MAX_SAFE_CURRENCY_AMOUNT,
    `Amount cannot exceed ${MAX_SAFE_CURRENCY_AMOUNT.toLocaleString()} (90 trillion)`
  )
  .refine(isValidMoneyPrecision, {
    message: 'Amount cannot have fractional sub-cent precision (maximum 2 decimal places)',
  });

/**
 * Standard 3-character uppercase ISO currency code.
 * Defaults to 'PKR' in accordance with MVP specifications.
 */
export const currencyCodeSchema = z
  .string({
    error: 'Currency must be a string code',
  })
  .trim()
  .toUpperCase()
  .length(3, 'Currency code must be exactly 3 uppercase letters (e.g. PKR, USD)')
  .default('PKR');

/**
 * 24-character hexadecimal ObjectId representation string.
 */
export const objectIdSchema = z
  .string({
    error: 'ID must be a string',
  })
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID: must be a 24-character hexadecimal string');

/**
 * Calendar-month Financial Period validation schema.
 */
export const financialPeriodSchema = z.object({
  periodYear: z
    .number({
      error: 'Period year must be a valid number',
    })
    .int('Period year must be an integer')
    .min(1900, 'Period year must be >= 1900')
    .max(2100, 'Period year must be <= 2100'),
  periodMonth: z
    .number({
      error: 'Period month must be a valid number',
    })
    .int('Period month must be an integer')
    .min(1, 'Period month must be between 1 and 12')
    .max(12, 'Period month must be between 1 and 12'),
});

/**
 * Coerced Date validation schema accepting ISO strings, epoch numbers, or Date instances.
 */
export const dateInputSchema = z.coerce.date({
  error: 'Invalid date format',
});

export type FinancialPeriodInput = z.infer<typeof financialPeriodSchema>;
