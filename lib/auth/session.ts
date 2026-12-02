import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { SessionRepository } from '../db/repositories/session';
import { UserRepository } from '../db/repositories/user';
import { SessionModel } from '../db/models/session';
import { connectToDatabase } from '../db/mongoose';
import { mapMongoSessionToDomain, type DomainSession, type DomainUser } from '../db/mongo-mappers';

// ==============================================================================
// 1. Session & Token Constants (ADR-02 Compliance)
// ==============================================================================

export const ACCESS_TOKEN_COOKIE = 'fintrack_access_token';
export const REFRESH_TOKEN_COOKIE = 'fintrack_refresh_token';
export const SESSION_ID_COOKIE = 'fintrack_session_id';

// Expirations in seconds
export const ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60; // 15 minutes
export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const ABSOLUTE_SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const TOKEN_SECRET =
  process.env.SESSION_SECRET ||
  process.env.AUTH_SECRET ||
  'fintrack-secure-default-secret-key-32-chars-minimum';

// ==============================================================================
// 2. JWT Access Token Signing & Verification (HMAC-SHA256)
// ==============================================================================

export interface AccessTokenPayload {
  sub: string; // userId
  sid: string; // sessionId
  email: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf8');
}

export function signAccessToken(payload: Omit<AccessTokenPayload, 'iat' | 'exp'>): string {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + ACCESS_TOKEN_EXPIRY_SECONDS;
  const fullPayload: AccessTokenPayload = { ...payload, iat, exp };

  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;

  const expectedSignature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const payload: AccessTokenPayload = JSON.parse(base64UrlDecode(encodedPayload));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      // Access token expired
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function hashRefreshToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateRawRefreshToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// ==============================================================================
// 3. Cookie Management (HttpOnly, SameSite=Lax, Secure)
// ==============================================================================

export async function setAuthCookies(params: {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
}): Promise<void> {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set(ACCESS_TOKEN_COOKIE, params.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_TOKEN_EXPIRY_SECONDS,
  });

  cookieStore.set(REFRESH_TOKEN_COOKIE, params.refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(ABSOLUTE_SESSION_LIFETIME_MS / 1000),
  });

  cookieStore.set(SESSION_ID_COOKIE, params.sessionId, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(ABSOLUTE_SESSION_LIFETIME_MS / 1000),
  });
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set(ACCESS_TOKEN_COOKIE, '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  cookieStore.set(REFRESH_TOKEN_COOKIE, '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  cookieStore.set(SESSION_ID_COOKIE, '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

// ==============================================================================
// 4. Session Operations
// ==============================================================================

export async function createAuthSession(
  userId: string,
  email: string,
  meta?: { ipAddress?: string | null; userAgent?: string | null }
): Promise<{ user: DomainUser; session: DomainSession }> {
  const user = await UserRepository.findUserById(userId);
  if (!user) {
    throw new Error('User not found.');
  }

  const rawRefreshToken = generateRawRefreshToken();
  const refreshTokenHash = hashRefreshToken(rawRefreshToken);
  const expiresAt = new Date(Date.now() + ABSOLUTE_SESSION_LIFETIME_MS);

  const session = await SessionRepository.createSession({
    userId,
    refreshTokenHash,
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
    expiresAt,
  });

  const accessToken = signAccessToken({
    sub: userId,
    sid: session.id,
    email,
  });

  await setAuthCookies({
    accessToken,
    refreshToken: rawRefreshToken,
    sessionId: session.id,
  });

  return { user, session };
}

export interface AuthSessionResult {
  user: DomainUser;
  session: DomainSession;
}

/**
 * Validates the current HTTP request session.
 * Evaluates access token, inactivity timeout, and performs refresh token rotation if needed.
 */
export async function validateRequestSession(): Promise<AuthSessionResult | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const rawRefreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  const sessionId = cookieStore.get(SESSION_ID_COOKIE)?.value;

  if ((!accessToken && !rawRefreshToken) || !sessionId) {
    return null;
  }

  await connectToDatabase();

  // 1. Fast path: Valid access token
  if (accessToken && sessionId) {
    const payload = verifyAccessToken(accessToken);
    if (payload && payload.sid === sessionId) {
      const [user, sessionDoc] = await Promise.all([
        UserRepository.findUserById(payload.sub),
        SessionModel.findById(payload.sid).exec(),
      ]);

      if (user && sessionDoc && !sessionDoc.isRevoked) {
        const now = Date.now();
        const lastActive = new Date(sessionDoc.lastActiveAt).getTime();
        const expiresAt = new Date(sessionDoc.expiresAt).getTime();

        // Check absolute expiry and inactivity timeout
        if (now < expiresAt && now - lastActive < INACTIVITY_TIMEOUT_MS) {
          // Slide inactivity timestamp in background
          SessionRepository.updateLastActiveAt(payload.sid, payload.sub).catch(() => {});

          return {
            user,
            session: mapMongoSessionToDomain(sessionDoc),
          };
        }
      }
    }
  }

  // 2. Refresh path: Access token expired or missing, rotate with refresh token
  if (rawRefreshToken && sessionId) {
    try {
      const oldTokenHash = hashRefreshToken(rawRefreshToken);
      const rawSession = await SessionRepository.findRawSessionByTokenHash(oldTokenHash);

      if (!rawSession || rawSession.id !== sessionId || rawSession.isRevoked) {
        // Token reuse or revoked: revoke all sessions as security safeguard
        if (rawSession?.userId) {
          await SessionRepository.revokeAllUserSessions(rawSession.userId);
        }
        await clearAuthCookies();
        return null;
      }

      const now = Date.now();
      const expiresAt = new Date(rawSession.expiresAt).getTime();
      const lastActive = new Date(rawSession.lastActiveAt).getTime();

      if (now >= expiresAt || now - lastActive >= INACTIVITY_TIMEOUT_MS) {
        // Session expired or inactivity limit exceeded
        await SessionRepository.revokeSession(rawSession.id, rawSession.userId);
        await clearAuthCookies();
        return null;
      }

      // Rotate refresh token
      const newRawRefreshToken = generateRawRefreshToken();
      const newRefreshTokenHash = hashRefreshToken(newRawRefreshToken);

      const rotatedSession = await SessionRepository.rotateRefreshTokenHash({
        sessionId: rawSession.id,
        userId: rawSession.userId,
        oldRefreshTokenHash: oldTokenHash,
        newRefreshTokenHash,
        newLastActiveAt: new Date(),
      });

      const user = await UserRepository.findUserById(rawSession.userId);
      if (!user) {
        await clearAuthCookies();
        return null;
      }

      // Issue new 15-minute access token
      const newAccessToken = signAccessToken({
        sub: user.id,
        sid: rawSession.id,
        email: user.email,
      });

      await setAuthCookies({
        accessToken: newAccessToken,
        refreshToken: newRawRefreshToken,
        sessionId: rawSession.id,
      });

      return { user, session: rotatedSession };
    } catch {
      await clearAuthCookies();
      return null;
    }
  }

  return null;
}

export async function destroyAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_ID_COOKIE)?.value;

  if (sessionId) {
    try {
      await connectToDatabase();
      const sessionDoc = await SessionModel.findById(sessionId).exec();
      if (sessionDoc) {
        await SessionRepository.revokeSession(sessionDoc._id.toString(), sessionDoc.userId);
      }
    } catch {
      // Ignore cleanup error
    }
  }

  await clearAuthCookies();
}
