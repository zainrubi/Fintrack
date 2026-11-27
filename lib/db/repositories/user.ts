import { UserModel, type IUser } from '../models/user';
import { connectToDatabase } from '../mongoose';
import { mapMongoUserToDomain, type DomainUser } from '../mongo-mappers';
import {
  DuplicateEmailError,
  RecordNotFoundError,
  ValidationError,
} from './errors';
import { validateRecordId } from './salary';

// ==============================================================================
// 1. Contracts & Interfaces
// ==============================================================================

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  name?: string | null;
  image?: string | null;
  currency?: string;
}

export interface UpdateUserProfileInput {
  name?: string | null;
  image?: string | null;
  currency?: string;
}

/**
 * Internal representation of a user containing authentication and security fields.
 * Strictly used within authentication and session evaluation workflows; never exposed
 * to public or client-facing domain layers.
 */
export interface AuthUserRecord extends DomainUser {
  passwordHash: string;
  failedLoginAttempts: number;
  lockoutUntil?: Date | null;
}

// ==============================================================================
// 2. Validation & Normalization Helpers
// ==============================================================================

/**
 * Normalizes an email address to trimmed lowercase and validates format.
 */
export function normalizeEmail(email: unknown): string {
  if (typeof email !== 'string' || email.trim() === '') {
    throw new ValidationError('A valid, non-empty email address is required.', 'email', email);
  }
  const trimmed = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    throw new ValidationError(`Invalid email address format: '${email}'`, 'email', email);
  }
  return trimmed;
}

function mapToAuthRecord(doc: IUser): AuthUserRecord {
  return {
    ...mapMongoUserToDomain(doc),
    passwordHash: doc.passwordHash,
    failedLoginAttempts: doc.failedLoginAttempts ?? 0,
    lockoutUntil: doc.lockoutUntil ?? null,
  };
}

// ==============================================================================
// 3. User Repository Implementation
// ==============================================================================

export class UserRepository {
  /**
   * Creates a new user record.
   *
   * Security Invariants:
   * - Email is normalized to lowercase and trimmed.
   * - Handles MongoDB duplicate key errors (code 11000) and maps to DuplicateEmailError.
   * - Never returns passwordHash in the returned DomainUser DTO.
   */
  static async createUser(input: CreateUserInput): Promise<DomainUser> {
    await connectToDatabase();

    const normalizedEmail = normalizeEmail(input.email);

    if (!input.passwordHash || typeof input.passwordHash !== 'string' || input.passwordHash.trim().length < 60) {
      throw new ValidationError(
        'A secure password hash (minimum 60 characters) is required.',
        'passwordHash'
      );
    }

    const currency = input.currency ? input.currency.trim().toUpperCase() : 'PKR';
    if (currency.length !== 3) {
      throw new ValidationError('Currency code must be exactly 3 characters.', 'currency', currency);
    }

    try {
      const userDoc = await UserModel.create({
        email: normalizedEmail,
        passwordHash: input.passwordHash.trim(),
        name: input.name ? input.name.trim() : null,
        image: input.image ? input.image.trim() : null,
        currency,
        isOnboarded: false,
        failedLoginAttempts: 0,
        lockoutUntil: null,
      });

      return mapMongoUserToDomain(userDoc);
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 11000) {
        throw new DuplicateEmailError(normalizedEmail);
      }
      throw err;
    }
  }

  /**
   * Finds a public DomainUser by normalized email.
   * Returns null if not found. Never exposes passwordHash or lockout internals.
   */
  static async findUserByEmail(email: string): Promise<DomainUser | null> {
    await connectToDatabase();
    const normalizedEmail = normalizeEmail(email);

    const doc = await UserModel.findOne({ email: normalizedEmail }).exec();
    if (!doc) return null;

    return mapMongoUserToDomain(doc);
  }

  /**
   * Finds a public DomainUser by unique userId.
   * Returns null if not found.
   */
  static async findUserById(userId: string): Promise<DomainUser | null> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    const doc = await UserModel.findById(validId).exec();
    if (!doc) return null;

    return mapMongoUserToDomain(doc);
  }

  /**
   * Finds an AuthUserRecord by email for authentication and password verification.
   * Exclusively used by authentication providers.
   */
  static async findAuthUserByEmail(email: string): Promise<AuthUserRecord | null> {
    await connectToDatabase();
    const normalizedEmail = normalizeEmail(email);

    const doc = await UserModel.findOne({ email: normalizedEmail }).exec();
    if (!doc) return null;

    return mapToAuthRecord(doc);
  }

  /**
   * Finds an AuthUserRecord by ID for session verification and password checking.
   */
  static async findAuthUserById(userId: string): Promise<AuthUserRecord | null> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    const doc = await UserModel.findById(validId).exec();
    if (!doc) return null;

    return mapToAuthRecord(doc);
  }

  /**
   * Updates permitted profile fields (name, image, currency).
   */
  static async updateProfile(userId: string, input: UpdateUserProfileInput): Promise<DomainUser> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    const updatePayload: Record<string, unknown> = {};

    if (input.name !== undefined) {
      updatePayload.name = input.name ? input.name.trim() : null;
    }
    if (input.image !== undefined) {
      updatePayload.image = input.image ? input.image.trim() : null;
    }
    if (input.currency !== undefined) {
      const code = input.currency.trim().toUpperCase();
      if (code.length !== 3) {
        throw new ValidationError('Currency code must be exactly 3 characters.', 'currency', code);
      }
      updatePayload.currency = code;
    }

    const updatedDoc = await UserModel.findByIdAndUpdate(
      validId,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).exec();

    if (!updatedDoc) {
      throw new RecordNotFoundError('User', validId);
    }

    return mapMongoUserToDomain(updatedDoc);
  }

  /**
   * Updates user onboarding status.
   */
  static async updateOnboardingStatus(userId: string, isOnboarded: boolean): Promise<DomainUser> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    const updatedDoc = await UserModel.findByIdAndUpdate(
      validId,
      { $set: { isOnboarded } },
      { new: true }
    ).exec();

    if (!updatedDoc) {
      throw new RecordNotFoundError('User', validId);
    }

    return mapMongoUserToDomain(updatedDoc);
  }

  /**
   * Records a failed login attempt and applies a 15-minute account lockout
   * after 5 consecutive failed attempts (mandated by ADR-02).
   */
  static async recordFailedLoginAttempt(
    userId: string
  ): Promise<{ failedLoginAttempts: number; lockoutUntil: Date | null }> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    const user = await UserModel.findById(validId).exec();
    if (!user) {
      throw new RecordNotFoundError('User', validId);
    }

    const newAttempts = (user.failedLoginAttempts ?? 0) + 1;
    let lockoutUntil: Date | null = user.lockoutUntil ?? null;

    // ADR-02 Policy: Account lockout after 5 consecutive failed attempts for 15 minutes
    if (newAttempts >= 5) {
      lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
    }

    user.failedLoginAttempts = newAttempts;
    user.lockoutUntil = lockoutUntil;
    await user.save();

    return { failedLoginAttempts: newAttempts, lockoutUntil };
  }

  /**
   * Resets failed login attempts and clears any active lockout after a successful login.
   */
  static async resetFailedLoginAttempts(userId: string): Promise<void> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    await UserModel.findByIdAndUpdate(validId, {
      $set: {
        failedLoginAttempts: 0,
        lockoutUntil: null,
      },
    }).exec();
  }

  /**
   * Explicitly sets lockout until a specific timestamp.
   */
  static async setLockout(userId: string, lockoutUntil: Date): Promise<void> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    await UserModel.findByIdAndUpdate(validId, {
      $set: { lockoutUntil },
    }).exec();
  }

  /**
   * Clears lockout and resets attempts.
   */
  static async clearLockout(userId: string): Promise<void> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    await UserModel.findByIdAndUpdate(validId, {
      $set: {
        lockoutUntil: null,
        failedLoginAttempts: 0,
      },
    }).exec();
  }

  /**
   * Updates user password hash through an explicit security method.
   * Also resets failed login attempts and clears lockout.
   */
  static async updatePasswordHash(userId: string, newPasswordHash: string): Promise<void> {
    await connectToDatabase();
    const validId = validateRecordId(userId, 'User');

    if (!newPasswordHash || typeof newPasswordHash !== 'string' || newPasswordHash.trim().length < 60) {
      throw new ValidationError(
        'A secure password hash (minimum 60 characters) is required.',
        'newPasswordHash'
      );
    }

    const updated = await UserModel.findByIdAndUpdate(validId, {
      $set: {
        passwordHash: newPasswordHash.trim(),
        failedLoginAttempts: 0,
        lockoutUntil: null,
      },
    }).exec();

    if (!updated) {
      throw new RecordNotFoundError('User', validId);
    }
  }
}

export default UserRepository;
