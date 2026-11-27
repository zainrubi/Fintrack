import { z } from 'zod';
import {
  currencyCodeSchema,
  dateInputSchema,
  objectIdSchema,
  positiveMoneySchema,
} from './common';

export const expenseTypeEnum = z.enum(['fixed', 'variable'] as const, {
  error: 'Expense type must be fixed or variable',
});

export const paymentFrequencyEnum = z.enum(
  [
    'daily',
    'weekly',
    'biweekly',
    'monthly',
    'quarterly',
    'semi-annually',
    'annually',
    'one-time',
  ] as const,
  {
    error: 'Invalid payment frequency option',
  }
);

/**
 * Schema for logging an actual incurred expense.
 */
export const createExpenseSchema = z.object({
  amount: positiveMoneySchema,
  categoryId: objectIdSchema,
  currency: currencyCodeSchema,
  expenseType: expenseTypeEnum,
  date: dateInputSchema,
  periodYear: z
    .number()
    .int('Period year must be an integer')
    .min(1900, 'Period year must be >= 1900')
    .max(2100, 'Period year must be <= 2100')
    .optional(),
  periodMonth: z
    .number()
    .int('Period month must be an integer')
    .min(1, 'Period month must be between 1 and 12')
    .max(12, 'Period month must be between 1 and 12')
    .optional(),
  description: z
    .string({
      error: 'Description must be a string',
    })
    .trim()
    .min(1, 'Description cannot be empty')
    .max(255, 'Description cannot exceed 255 characters'),
  isRecurring: z.boolean().default(false),
  recurringFrequency: paymentFrequencyEnum.optional().nullable(),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional()
    .nullable(),
});

/**
 * Schema for updating an existing expense transaction.
 */
export const updateExpenseSchema = z.object({
  amount: positiveMoneySchema.optional(),
  categoryId: objectIdSchema.optional(),
  currency: currencyCodeSchema.optional(),
  expenseType: expenseTypeEnum.optional(),
  date: dateInputSchema.optional(),
  periodYear: z.number().int().min(1900).max(2100).optional(),
  periodMonth: z.number().int().min(1).max(12).optional(),
  description: z.string().trim().min(1).max(255).optional(),
  isRecurring: z.boolean().optional(),
  recurringFrequency: paymentFrequencyEnum.optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
