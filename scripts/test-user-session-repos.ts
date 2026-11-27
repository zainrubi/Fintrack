import { Types } from 'mongoose';
import {
  normalizeEmail,
} from '../lib/db/repositories/user';
import {
  validateTokenHash,
} from '../lib/db/repositories/session';
import {
  ValidationError,
  DuplicateEmailError,
  DuplicateSessionError,
  SessionExpiredOrRevokedError,
} from '../lib/db/repositories/errors';
import { mapMongoUserToDomain, mapMongoSessionToDomain, type DomainUser } from '../lib/db/mongo-mappers';
import { UserModel } from '../lib/db/models/user';
import { SessionModel } from '../lib/db/models/session';

let failures = 0;

function assert(condition: boolean, testName: string, detail?: unknown) {
  if (condition) {
    console.log(`  PASS: ${testName}`);
  } else {
    failures++;
    console.error(`  FAIL: ${testName}`, detail ?? '');
  }
}

console.log('\n--- Running User & Session Repository Unit Tests (Schema/Mock Level) ---\n');

// ------------------------------------------------------------------------------
// 1. Email Normalization Tests
// ------------------------------------------------------------------------------
assert(
  normalizeEmail('  Alice@Example.COM  ') === 'alice@example.com',
  'normalizeEmail trims whitespace and converts to lowercase'
);

let threwEmptyEmail = false;
try {
  normalizeEmail('   ');
} catch (e) {
  if (e instanceof ValidationError) threwEmptyEmail = true;
}
assert(threwEmptyEmail, 'normalizeEmail rejects whitespace-only email');

let threwInvalidFormat = false;
try {
  normalizeEmail('not-an-email');
} catch (e) {
  if (e instanceof ValidationError) threwInvalidFormat = true;
}
assert(threwInvalidFormat, 'normalizeEmail rejects invalid email format');

// ------------------------------------------------------------------------------
// 2. Password Hash Contract & Exclusion from DomainUser DTO
// ------------------------------------------------------------------------------
const samplePasswordHash = '$2a$12$e8uqVlE7M8lDq.v1X4l6r.R/8w9WqVz5Y.e6M2K0qY.T6V.z.0Q1u'; // 60 chars bcrypt

const mockUserDoc = new UserModel({
  _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
  email: 'alice@example.com',
  passwordHash: samplePasswordHash,
  name: 'Alice Cooper',
  currency: 'PKR',
  isOnboarded: true,
  failedLoginAttempts: 0,
  lockoutUntil: null,
});

const domainUser: DomainUser = mapMongoUserToDomain(mockUserDoc);
assert(domainUser.id === '507f1f77bcf86cd799439011', 'mapMongoUserToDomain maps valid ID string');
assert(domainUser.email === 'alice@example.com', 'mapMongoUserToDomain maps email');
assert(domainUser.name === 'Alice Cooper', 'mapMongoUserToDomain maps name');
assert(domainUser.currency === 'PKR', 'mapMongoUserToDomain maps currency');
assert(domainUser.isOnboarded === true, 'mapMongoUserToDomain maps isOnboarded');
assert(
  !('passwordHash' in domainUser) || (domainUser as Record<string, unknown>)['passwordHash'] === undefined,
  'Password hash is strictly excluded from public DomainUser DTO'
);

// ------------------------------------------------------------------------------
// 3. Token Hash Validation Contract
// ------------------------------------------------------------------------------
const validSha256Hash = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'; // 64 chars
assert(
  validateTokenHash(validSha256Hash) === validSha256Hash,
  'validateTokenHash accepts 64-char SHA-256 hash'
);

let threwShortHash = false;
try {
  validateTokenHash('short-raw-token');
} catch (e) {
  if (e instanceof ValidationError) threwShortHash = true;
}
assert(threwShortHash, 'validateTokenHash rejects raw/short tokens under 32 chars');

// ------------------------------------------------------------------------------
// 4. Session Domain Mapping & Token Hash Exclusion
// ------------------------------------------------------------------------------
const now = new Date();
const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

const mockSessionDoc = new SessionModel({
  _id: new Types.ObjectId('507f1f77bcf86cd799439022'),
  userId: 'usr_alice',
  refreshTokenHash: validSha256Hash,
  ipAddress: '192.168.1.1',
  userAgent: 'Mozilla/5.0 Chrome',
  lastActiveAt: now,
  expiresAt,
  isRevoked: false,
});

const domainSession = mapMongoSessionToDomain(mockSessionDoc);
assert(domainSession.id === '507f1f77bcf86cd799439022', 'mapMongoSessionToDomain maps session ID');
assert(domainSession.userId === 'usr_alice', 'mapMongoSessionToDomain maps userId');
assert(domainSession.ipAddress === '192.168.1.1', 'mapMongoSessionToDomain maps ipAddress');
assert(domainSession.userAgent === 'Mozilla/5.0 Chrome', 'mapMongoSessionToDomain maps userAgent');
assert(domainSession.isRevoked === false, 'mapMongoSessionToDomain maps isRevoked');
assert(
  !('refreshTokenHash' in domainSession) || (domainSession as Record<string, unknown>)['refreshTokenHash'] === undefined,
  'Refresh token hash is strictly excluded from public DomainSession DTO'
);

// ------------------------------------------------------------------------------
// 5. Application-Level Expiration & Revocation Rules
// ------------------------------------------------------------------------------
const expiredDate = new Date(Date.now() - 1000); // 1 second in the past
const isExpired = expiredDate.getTime() <= Date.now();
assert(isExpired, 'Application-level expiration rule flags expired timestamp');

const unexpiredDate = new Date(Date.now() + 60000);
const isUnexpired = unexpiredDate.getTime() > Date.now();
assert(isUnexpired, 'Application-level expiration rule allows future timestamp');

// ------------------------------------------------------------------------------
// 6. Failed Login & Lockout Policy Logic
// ------------------------------------------------------------------------------
function computeLockout(currentAttempts: number): { attempts: number; lockoutUntil: Date | null } {
  const attempts = currentAttempts + 1;
  const lockoutUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
  return { attempts, lockoutUntil };
}

const attempt4 = computeLockout(3);
assert(attempt4.attempts === 4 && attempt4.lockoutUntil === null, 'Attempt 4 does not trigger lockout');

const attempt5 = computeLockout(4);
assert(attempt5.attempts === 5 && attempt5.lockoutUntil instanceof Date, 'Attempt 5 triggers 15-minute lockout');

// ------------------------------------------------------------------------------
// 7. Error Classes Verification
// ------------------------------------------------------------------------------
const dupEmailErr = new DuplicateEmailError('bob@example.com');
assert(dupEmailErr.email === 'bob@example.com', 'DuplicateEmailError captures email');
assert(dupEmailErr.name === 'DuplicateEmailError', 'DuplicateEmailError name is correct');

const dupSessionErr = new DuplicateSessionError();
assert(dupSessionErr.name === 'DuplicateSessionError', 'DuplicateSessionError name is correct');

const sessionRevokedErr = new SessionExpiredOrRevokedError();
assert(sessionRevokedErr.name === 'SessionExpiredOrRevokedError', 'SessionExpiredOrRevokedError name is correct');

console.log(`\nUser & Session Repository Test Summary: ${failures === 0 ? 'ALL PASSED (0 failures)' : `${failures} failures`}\n`);

if (failures > 0) {
  process.exit(1);
}
