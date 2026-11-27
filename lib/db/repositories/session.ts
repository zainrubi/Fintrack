import { SessionModel } from '../models/session';
import { connectToDatabase } from '../mongoose';
import { mapMongoSessionToDomain, type DomainSession } from '../mongo-mappers';
import {
  DuplicateSessionError,
  RecordNotFoundError,
  SessionExpiredOrRevokedError,
  ValidationError,
} from './errors';
import { validateRecordId, validateUserId } from './salary';

// ==============================================================================
// 1. Contracts & Interfaces
// ==============================================================================

export interface CreateSessionInput {
  userId: string;
  refreshTokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  lastActiveAt?: Date;
  expiresAt: Date;
}

export interface RotateTokenParams {
  sessionId: string;
  userId: string;
  oldRefreshTokenHash: string;
  newRefreshTokenHash: string;
  newExpiresAt?: Date;
  newLastActiveAt?: Date;
}

export interface RawSessionLookup {
  id: string;
  userId: string;
  isRevoked: boolean;
  expiresAt: Date;
  lastActiveAt: Date;
}

// ==============================================================================
// 2. Token & Hash Validation Helpers
// ==============================================================================

export function validateTokenHash(hash: unknown, paramName: string = 'refreshTokenHash'): string {
  if (typeof hash !== 'string' || hash.trim() === '') {
    throw new ValidationError(`A valid, non-empty ${paramName} is required.`, paramName, hash);
  }
  const trimmed = hash.trim();
  if (trimmed.length < 32) {
    throw new ValidationError(
      `${paramName} must be a cryptographic hash of at least 32 characters.`,
      paramName
    );
  }
  return trimmed;
}

// ==============================================================================
// 3. Session Repository Implementation
// ==============================================================================

export class SessionRepository {
  /**
   * Creates a new session in the MongoDB-backed session registry.
   *
   * Security Invariants:
   * - Only cryptographic token hashes are stored; raw refresh tokens are NEVER stored.
   * - Handles MongoDB duplicate key collisions (code 11000) and maps to DuplicateSessionError.
   * - Never returns the refreshTokenHash in public DomainSession DTOs.
   */
  static async createSession(input: CreateSessionInput): Promise<DomainSession> {
    await connectToDatabase();

    const validUserId = validateUserId(input.userId);
    const validHash = validateTokenHash(input.refreshTokenHash, 'refreshTokenHash');

    if (!(input.expiresAt instanceof Date) || isNaN(input.expiresAt.getTime())) {
      throw new ValidationError('A valid expiresAt Date is required.', 'expiresAt', input.expiresAt);
    }

    try {
      const doc = await SessionModel.create({
        userId: validUserId,
        refreshTokenHash: validHash,
        ipAddress: input.ipAddress ? input.ipAddress.trim() : null,
        userAgent: input.userAgent ? input.userAgent.trim() : null,
        lastActiveAt: input.lastActiveAt ?? new Date(),
        expiresAt: input.expiresAt,
        isRevoked: false,
      });

      return mapMongoSessionToDomain(doc);
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 11000) {
        throw new DuplicateSessionError();
      }
      throw err;
    }
  }

  /**
   * Finds an active, non-revoked, and unexpired session by refresh-token hash.
   *
   * Security Invariant:
   * Performs mandatory application-level expiration validation (`expiresAt > now`),
   * because MongoDB TTL index cleanup is asynchronous and cannot be relied upon
   * for sub-second security enforcement.
   */
  static async findActiveSessionByTokenHash(refreshTokenHash: string): Promise<DomainSession | null> {
    await connectToDatabase();
    const validHash = validateTokenHash(refreshTokenHash);

    const doc = await SessionModel.findOne({
      refreshTokenHash: validHash,
      isRevoked: false,
    }).exec();

    if (!doc) {
      return null;
    }

    // Application-level expiration check
    if (doc.expiresAt.getTime() <= Date.now()) {
      return null;
    }

    return mapMongoSessionToDomain(doc);
  }

  /**
   * Performs a raw session lookup by token hash to detect token reuse or replay attacks.
   * If a previously rotated or revoked token hash is presented, the caller can identify
   * the compromised user account and immediately trigger family session revocation.
   */
  static async findRawSessionByTokenHash(refreshTokenHash: string): Promise<RawSessionLookup | null> {
    await connectToDatabase();
    const validHash = validateTokenHash(refreshTokenHash);

    const doc = await SessionModel.findOne({ refreshTokenHash: validHash }).exec();
    if (!doc) {
      return null;
    }

    return {
      id: doc._id.toString(),
      userId: doc.userId,
      isRevoked: doc.isRevoked,
      expiresAt: doc.expiresAt,
      lastActiveAt: doc.lastActiveAt,
    };
  }

  /**
   * Returns all active, unrevoked, and unexpired sessions belonging to an authenticated user.
   * Enforces strict multi-tenant isolation via authenticated userId.
   */
  static async findActiveSessionsByUserId(userId: string): Promise<DomainSession[]> {
    await connectToDatabase();
    const validUserId = validateUserId(userId);

    const docs = await SessionModel.find({
      userId: validUserId,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .exec();

    return docs.map((doc) => mapMongoSessionToDomain(doc));
  }

  /**
   * Returns all session records (including historical/revoked) for a specific user.
   * Used for device inspection in user settings.
   */
  static async findAllSessionsByUserId(userId: string): Promise<DomainSession[]> {
    await connectToDatabase();
    const validUserId = validateUserId(userId);

    const docs = await SessionModel.find({ userId: validUserId })
      .sort({ createdAt: -1 })
      .exec();

    return docs.map((doc) => mapMongoSessionToDomain(doc));
  }

  /**
   * Updates sliding inactivity timestamp (lastActiveAt) for an active session.
   * Enforces tenant ownership to prevent cross-user mutations.
   */
  static async updateLastActiveAt(
    sessionId: string,
    userId: string,
    lastActiveAt?: Date
  ): Promise<void> {
    await connectToDatabase();
    const validSessionId = validateRecordId(sessionId, 'Session');
    const validUserId = validateUserId(userId);

    const res = await SessionModel.findOneAndUpdate(
      {
        _id: validSessionId,
        userId: validUserId,
        isRevoked: false,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { lastActiveAt: lastActiveAt ?? new Date() },
      }
    ).exec();

    if (!res) {
      throw new RecordNotFoundError('Session', validSessionId);
    }
  }

  /**
   * Rotates a refresh-token hash atomically.
   *
   * Security Invariants:
   * - Uses atomic findOneAndUpdate matching `_id`, `userId`, `oldRefreshTokenHash`,
   *   `isRevoked: false`, and `expiresAt > now`.
   * - If any condition fails (e.g. token already rotated or reused), the update fails
   *   and throws SessionExpiredOrRevokedError, preventing race conditions or replay.
   */
  static async rotateRefreshTokenHash(params: RotateTokenParams): Promise<DomainSession> {
    await connectToDatabase();

    const validSessionId = validateRecordId(params.sessionId, 'Session');
    const validUserId = validateUserId(params.userId);
    const validOldHash = validateTokenHash(params.oldRefreshTokenHash, 'oldRefreshTokenHash');
    const validNewHash = validateTokenHash(params.newRefreshTokenHash, 'newRefreshTokenHash');

    const updateFields: Record<string, unknown> = {
      refreshTokenHash: validNewHash,
      lastActiveAt: params.newLastActiveAt ?? new Date(),
    };

    if (params.newExpiresAt) {
      if (!(params.newExpiresAt instanceof Date) || isNaN(params.newExpiresAt.getTime())) {
        throw new ValidationError('Invalid newExpiresAt Date provided.', 'newExpiresAt');
      }
      updateFields.expiresAt = params.newExpiresAt;
    }

    try {
      const updatedDoc = await SessionModel.findOneAndUpdate(
        {
          _id: validSessionId,
          userId: validUserId,
          refreshTokenHash: validOldHash,
          isRevoked: false,
          expiresAt: { $gt: new Date() },
        },
        { $set: updateFields },
        { new: true }
      ).exec();

      if (!updatedDoc) {
        throw new SessionExpiredOrRevokedError(
          `Unable to rotate session '${validSessionId}'. The session may be expired, revoked, or already rotated.`
        );
      }

      return mapMongoSessionToDomain(updatedDoc);
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 11000) {
        throw new DuplicateSessionError();
      }
      throw err;
    }
  }

  /**
   * Revokes a single session belonging to the authenticated user.
   * Enforces tenant ownership: a user cannot revoke another user's session.
   */
  static async revokeSession(sessionId: string, userId: string): Promise<void> {
    await connectToDatabase();
    const validSessionId = validateRecordId(sessionId, 'Session');
    const validUserId = validateUserId(userId);

    const updated = await SessionModel.findOneAndUpdate(
      {
        _id: validSessionId,
        userId: validUserId,
      },
      {
        $set: { isRevoked: true },
      }
    ).exec();

    if (!updated) {
      throw new RecordNotFoundError('Session', validSessionId);
    }
  }

  /**
   * Immediately revokes all active sessions for a user across all devices.
   * Mandated by ADR-02 upon password change, credential recovery, or explicit "log out everywhere".
   *
   * @returns The count of sessions marked as revoked.
   */
  static async revokeAllUserSessions(userId: string): Promise<number> {
    await connectToDatabase();
    const validUserId = validateUserId(userId);

    const result = await SessionModel.updateMany(
      {
        userId: validUserId,
        isRevoked: false,
      },
      {
        $set: { isRevoked: true },
      }
    ).exec();

    return result.modifiedCount;
  }

  /**
   * Deletes expired or revoked sessions manually (as an operational cleanup utility).
   */
  static async deleteExpiredSessions(): Promise<number> {
    await connectToDatabase();
    const result = await SessionModel.deleteMany({
      $or: [{ expiresAt: { $lt: new Date() } }, { isRevoked: true }],
    }).exec();

    return result.deletedCount;
  }
}

export default SessionRepository;
