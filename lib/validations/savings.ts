import { z } from 'zod';
import {
  currencyCodeSchema,
  dateInputSchema,
  objectIdSchema,
  positiveMoneySchema,
} from './common';

/**
 * Schema for recording actual cash allocated to savings.
 *
 * LOCKED PRODUCT INVARIANT:
 * - Savings contributions are actual cash transactions that decrement the period's
 *   estimated remaining salary and increment accumulated reserves.
 * - Savings goal creation and tracking are Post-MVP features; no savings goals
 *   are created in the MVP.
 */
export const createSavingsRecordSchema = z.object({
  amount: positiveMoneySchema,
  categoryId: objectIdSchema,
  currency: currencyCodeSchema,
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
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional()
    .nullable(),
});

/**
 * Schema for updating an existing savings transaction.
 */
export const updateSavingsRecordSchema = z.object({
  amount: positiveMoneySchema.optional(),
  categoryId: objectIdSchema.optional(),
  currency: currencyCodeSchema.optional(),
  date: dateInputSchema.optional(),
  periodYear: z.number().int().min(1900).max(2100).optional(),
  periodMonth: z.number().int().min(1).max(12).optional(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type CreateSavingsInput = z.infer<typeof createSavingsRecordSchema>;
export type UpdateSavingsInput = z.infer<typeof updateSavingsRecordSchema>;

