import { z } from 'zod';
import {
  currencyCodeSchema,
  dateInputSchema,
  positiveMoneySchema,
} from './common';

/**
 * Schema for creating a monthly primary salary record.
 *
 * LOCKED PRODUCT INVARIANT:
 * - Exactly ONE primary salary record exists per user per Financial Period (calendar month).
 * - Additional earnings (bonuses, freelance, overtime, allowances) are manually incorporated
 *   by editing this single primary salary amount.
 * - No separate secondary, bonus, or freelance income record schemas exist in the MVP.
 */
export const createSalarySchema = z.object({
  amount: positiveMoneySchema,
  currency: currencyCodeSchema,
  salaryType: z
    .literal('primary', {
      message: 'Salary type must be primary in MVP',
    })
    .default('primary'),
  payPeriodYear: z
    .number({
      error: 'Pay period year must be a valid number',
    })
    .int('Pay period year must be an integer')
    .min(1900, 'Pay period year must be >= 1900')
    .max(2100, 'Pay period year must be <= 2100'),
  payPeriodMonth: z
    .number({
      error: 'Pay period month must be a valid number',
    })
    .int('Pay period month must be an integer')
    .min(1, 'Pay period month must be between 1 and 12')
    .max(12, 'Pay period month must be between 1 and 12'),
  paymentDate: dateInputSchema,
  employerOrSource: z
    .string()
    .trim()
    .max(150, 'Employer or source cannot exceed 150 characters')
    .optional()
    .nullable(),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional()
    .nullable(),
});

/**
 * Schema for updating an existing monthly primary salary record.
 */
export const updateSalarySchema = z.object({
  amount: positiveMoneySchema.optional(),
  currency: currencyCodeSchema.optional(),
  salaryType: z.literal('primary', { message: 'Salary type must be primary in MVP' }).optional(),
  paymentDate: dateInputSchema.optional(),
  employerOrSource: z
    .string()
    .trim()
    .max(150, 'Employer or source cannot exceed 150 characters')
    .optional()
    .nullable(),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional()
    .nullable(),
});

export type CreateSalaryInput = z.infer<typeof createSalarySchema>;
export type UpdateSalaryInput = z.infer<typeof updateSalarySchema>;
