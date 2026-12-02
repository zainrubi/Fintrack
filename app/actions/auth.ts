'use server';

import { redirect } from 'next/navigation';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { createAuthSession, destroyAuthSession, validateRequestSession } from '@/lib/auth/session';
import { UserRepository } from '@/lib/db/repositories/user';
import { loginSchema, registerSchema, onboardingSchema } from '@/lib/validations/auth';

export interface ActionResponse {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Server Action: Authenticates an existing user via email and password.
 * Enforces account lockout after 5 consecutive failed attempts.
 */
export async function loginAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  const rawEmail = formData.get('email');
  const rawPassword = formData.get('password');
  const rawRememberMe = formData.get('rememberMe');

  const validation = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    rememberMe: rawRememberMe === 'on' || rawRememberMe === 'true',
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      if (issue.path[0]) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
    }
    return { error: 'Please correct the errors in the form.', fieldErrors };
  }

  const { email, password } = validation.data;

  try {
    const authUser = await UserRepository.findAuthUserByEmail(email);

    if (!authUser) {
      // Ambiguous error to prevent email enumeration
      return { error: 'Invalid email address or password. Please verify your credentials.' };
    }

    // Check account lockout
    if (authUser.lockoutUntil && new Date(authUser.lockoutUntil) > new Date()) {
      const remainingMinutes = Math.ceil(
        (new Date(authUser.lockoutUntil).getTime() - Date.now()) / (60 * 1000)
      );
      return {
        error: `Account temporarily locked due to too many failed attempts. Please try again in ${Math.max(
          1,
          remainingMinutes
        )} minute(s).`,
      };
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, authUser.passwordHash);

    if (!isPasswordValid) {
      const attemptResult = await UserRepository.recordFailedLoginAttempt(authUser.id);
      if (attemptResult.lockoutUntil) {
        return {
          error:
            'Too many failed login attempts. Your account has been temporarily locked for 15 minutes.',
        };
      }
      return { error: 'Invalid email address or password. Please verify your credentials.' };
    }

    // Reset failed login attempts on successful authentication
    if (authUser.failedLoginAttempts > 0 || authUser.lockoutUntil) {
      await UserRepository.resetFailedLoginAttempts(authUser.id);
    }

    // Create session and set HttpOnly cookies
    await createAuthSession(authUser.id, authUser.email);

    if (!authUser.isOnboarded) {
      redirect('/onboarding');
    } else {
      redirect('/dashboard');
    }
  } catch (err: unknown) {
    // Re-throw redirect exceptions (Next.js navigation mechanism)
    if (err && typeof err === 'object' && 'digest' in err) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'An unexpected error occurred during sign in.';
    return { error: message };
  }
}

/**
 * Server Action: Registers a new user account.
 * Forwards to /onboarding upon success.
 */
export async function registerAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  const rawName = formData.get('name');
  const rawEmail = formData.get('email');
  const rawPassword = formData.get('password');
  const rawConfirmPassword = formData.get('confirmPassword');

  const validation = registerSchema.safeParse({
    name: rawName,
    email: rawEmail,
    password: rawPassword,
    confirmPassword: rawConfirmPassword,
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      if (issue.path[0]) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
    }
    return { error: 'Please correct the validation errors below.', fieldErrors };
  }

  const { name, email, password } = validation.data;

  try {
    const existing = await UserRepository.findUserByEmail(email);
    if (existing) {
      return {
        error: 'An account with this email address already exists. Please sign in instead.',
      };
    }

    const passwordHash = await hashPassword(password);
    const createdUser = await UserRepository.createUser({
      name,
      email,
      passwordHash,
      currency: 'PKR',
    });

    // Establish authenticated session
    await createAuthSession(createdUser.id, createdUser.email);

    redirect('/onboarding');
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'digest' in err) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'Failed to register account.';
    return { error: message };
  }
}

/**
 * Server Action: Completes user onboarding profile setup.
 * Persists base currency and marks isOnboarded = true on the user model.
 */
export async function onboardingAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  const session = await validateRequestSession();
  if (!session) {
    redirect('/login');
  }

  const rawCurrency = formData.get('currency');
  const rawTargetIncome = formData.get('targetIncome');
  const rawEmergencyMonths = formData.get('emergencyFundMonths');

  const parsedTargetIncome =
    rawTargetIncome && String(rawTargetIncome).trim() !== ''
      ? parseFloat(String(rawTargetIncome).replace(/,/g, ''))
      : null;

  const parsedEmergencyMonths =
    rawEmergencyMonths && String(rawEmergencyMonths).trim() !== ''
      ? parseInt(String(rawEmergencyMonths), 10)
      : 6;

  const validation = onboardingSchema.safeParse({
    currency: rawCurrency || 'PKR',
    targetIncome: parsedTargetIncome,
    emergencyFundMonths: parsedEmergencyMonths,
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      if (issue.path[0]) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
    }
    return { error: 'Invalid configuration values.', fieldErrors };
  }

  const { currency } = validation.data;

  try {
    // 1. Update base currency in user profile
    await UserRepository.updateProfile(session.user.id, { currency });

    // 2. Mark onboarding completed
    await UserRepository.updateOnboardingStatus(session.user.id, true);

    redirect('/dashboard');
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'digest' in err) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'Failed to save onboarding configuration.';
    return { error: message };
  }
}

/**
 * Server Action: Destroys session and redirects to /login.
 */
export async function logoutAction(): Promise<void> {
  await destroyAuthSession();
  redirect('/login');
}
