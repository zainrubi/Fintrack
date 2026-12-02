import { z } from 'zod';
import { currencyCodeSchema } from './common';

export const loginSchema = z.object({
  email: z
    .string({
      error: 'Email is required',
    })
    .trim()
    .toLowerCase()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string({
      error: 'Password is required',
    })
    .min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string({
        error: 'Full name is required',
      })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string({
        error: 'Email is required',
      })
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address'),
    password: z
      .string({
        error: 'Password is required',
      })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password cannot exceed 128 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string({
      error: 'Password confirmation is required',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const onboardingSchema = z.object({
  currency: currencyCodeSchema.default('PKR'),
  targetIncome: z
    .number()
    .positive('Target income must be greater than zero')
    .optional()
    .nullable(),
  emergencyFundMonths: z
    .number()
    .int()
    .min(1)
    .max(24)
    .default(6),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
