import { z } from 'zod';
import {
  nonNegativeMoneySchema,
  objectIdSchema,
} from './common';

/**
 * Schema for a single category envelope within a Zero-Based Budget.
 * Planned allocations represent forward-looking spending limits and can be 0 or positive.
 */
export const budgetEnvelopeSchema = z.object({
  categoryId: objectIdSchema,
  plannedAmount: nonNegativeMoneySchema,
});

/**
 * Schema for saving/updating a monthly Zero-Based Budget allocation plan.
 *
 * LOCKED PRODUCT INVARIANTS:
 * - Exactly ONE budget document exists per user per Financial Period (calendar month).
 * - Envelopes are embedded subdocuments.
 * - Duplicate category allocations within the same budget are strictly prohibited.
 * - Planned budget allocations represent spending intentions; they NEVER deduct cash
 *   from recorded salary or decrement the Remaining Salary (Estimate).
 */
export const saveBudgetSchema = z.object({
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
  envelopes: z
    .array(budgetEnvelopeSchema, {
      error: 'Envelopes must be an array of category allocations',
    })
    .refine(
      (envelopes) => {
        const ids = envelopes.map((env) => env.categoryId.toLowerCase());
        return new Set(ids).size === ids.length;
      },
      {
        message: 'Duplicate category allocation detected: each category may appear at most once per budget',
        path: ['envelopes'],
      }
    ),
});

export type BudgetEnvelopeInput = z.infer<typeof budgetEnvelopeSchema>;
export type SaveBudgetInput = z.infer<typeof saveBudgetSchema>;
