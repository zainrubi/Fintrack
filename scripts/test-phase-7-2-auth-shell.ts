import assert from 'node:assert';
import { hashPassword, verifyPassword } from '../lib/auth/password';
import {
  signAccessToken,
  verifyAccessToken,
  generateRawRefreshToken,
  hashRefreshToken,
} from '../lib/auth/session';
import {
  parseFinancialPeriod,
  getCurrentCalendarPeriod,
  formatPeriodName,
} from '../lib/utils/period';
import {
  loginSchema,
  registerSchema,
  onboardingSchema,
} from '../lib/validations/auth';

async function runTests() {
  console.log('--- Running Phase 7.2 Authentication & App Shell Tests ---');

  // =========================================================================
  // 1. Password Hashing & Constant-Time Verification Tests
  // =========================================================================
  console.log('\n--- 1. Password Hashing & Verification ---');
  const password = 'SuperSecretPassword123!';
  const hash = await hashPassword(password);

  assert(hash.startsWith('$scrypt$'), 'Hash must start with $scrypt$');
  assert(hash.length >= 60, `Hash length (${hash.length}) must satisfy >= 60 chars database invariant`);
  console.log(`  PASS: hashPassword produced valid scrypt hash of length ${hash.length}`);

  const isMatch = await verifyPassword(password, hash);
  assert(isMatch === true, 'verifyPassword must return true for correct password');
  console.log('  PASS: verifyPassword authenticated matching password');

  const isWrong = await verifyPassword('WrongPassword123!', hash);
  assert(isWrong === false, 'verifyPassword must return false for wrong password');
  console.log('  PASS: verifyPassword rejected incorrect password');

  const isInvalidFormat = await verifyPassword(password, 'invalid-hash-string');
  assert(isInvalidFormat === false, 'verifyPassword safely rejected unformatted hash');
  console.log('  PASS: verifyPassword safely handled invalid hash format');

  // =========================================================================
  // 2. JWT Access Token Signing & Verification Tests
  // =========================================================================
  console.log('\n--- 2. JWT Access Token (15-min expiry) ---');
  const tokenPayload = {
    sub: '507f1f77bcf86cd799439011',
    sid: '507f191e810c19729de860ea',
    email: 'zain@example.com',
  };

  const token = signAccessToken(tokenPayload);
  assert(typeof token === 'string', 'Token must be a string');
  assert(token.split('.').length === 3, 'Token must have header.payload.signature format');
  console.log('  PASS: signAccessToken issued HMAC-SHA256 compact token');

  const verified = verifyAccessToken(token);
  assert(verified !== null, 'Valid token must be successfully verified');
  assert(verified.sub === tokenPayload.sub, 'Payload sub must match userId');
  assert(verified.sid === tokenPayload.sid, 'Payload sid must match sessionId');
  assert(verified.email === tokenPayload.email, 'Payload email must match user email');
  assert(verified.exp > verified.iat, 'Token exp must be strictly greater than iat');
  assert(verified.exp - verified.iat === 15 * 60, 'Token expiry must be exactly 15 minutes (900 seconds)');
  console.log('  PASS: verifyAccessToken decoded and validated 15-minute token');

  const tampered = token.slice(0, -5) + 'xxxxx';
  const invalidSignature = verifyAccessToken(tampered);
  assert(invalidSignature === null, 'Tampered token must be rejected');
  console.log('  PASS: verifyAccessToken rejected tampered signature');

  // =========================================================================
  // 3. Refresh Token Hashing & Generation Tests
  // =========================================================================
  console.log('\n--- 3. Refresh Token Generation & SHA-256 Hashing ---');
  const rawRefreshToken = generateRawRefreshToken();
  assert(rawRefreshToken.length === 64, 'Raw refresh token must be a 64-character hex string');
  console.log('  PASS: generateRawRefreshToken produced 32-byte cryptographic random hex');

  const tokenHash = hashRefreshToken(rawRefreshToken);
  assert(tokenHash.length === 64, 'Refresh token hash must be a 64-character SHA-256 hex string');
  assert(tokenHash !== rawRefreshToken, 'Stored hash must differ from raw token');
  console.log('  PASS: hashRefreshToken produced valid SHA-256 digest');

  // =========================================================================
  // 4. Financial Period Parser & Historical Detection Tests
  // =========================================================================
  console.log('\n--- 4. Financial Period Selection & Historical State ---');
  const parsedOct2026 = parseFinancialPeriod('2026-10');
  assert(parsedOct2026.year === 2026, 'Parsed year must be 2026');
  assert(parsedOct2026.month === 10, 'Parsed month must be 10');
  assert(parsedOct2026.periodString === '2026-10', 'Period string must be 2026-10');
  console.log('  PASS: parseFinancialPeriod parsed valid 2026-10 query string');

  const current = getCurrentCalendarPeriod();
  const parsedEmpty = parseFinancialPeriod(null);
  assert(parsedEmpty.periodString === current.periodString, 'Empty period query defaults to current calendar month');
  console.log(`  PASS: parseFinancialPeriod safely defaulted null to current month (${current.periodString})`);

  const parsedPast = parseFinancialPeriod('2020-01');
  assert(parsedPast.isHistorical === true, 'Past period must be flagged as isHistorical = true');
  console.log('  PASS: parseFinancialPeriod correctly flagged 2020-01 as historical');

  const label = formatPeriodName(10, 2026);
  assert(label === 'October 2026', 'formatPeriodName must format month number to readable month name');
  console.log('  PASS: formatPeriodName produced "October 2026"');

  // =========================================================================
  // 5. Zod Validation Schemas for Authentication & Onboarding
  // =========================================================================
  console.log('\n--- 5. Zod Validation Schemas ---');
  const validLogin = loginSchema.safeParse({
    email: 'ZAIN@example.com',
    password: 'Password123!',
  });
  assert(validLogin.success === true, 'Valid login credentials must pass validation');
  assert(validLogin.data.email === 'zain@example.com', 'Email must be normalized to lowercase');
  console.log('  PASS: loginSchema normalized email and accepted valid input');

  const invalidEmailLogin = loginSchema.safeParse({
    email: 'not-an-email',
    password: 'Password123!',
  });
  assert(invalidEmailLogin.success === false, 'Invalid email must fail loginSchema');
  console.log('  PASS: loginSchema rejected invalid email format');

  const validRegister = registerSchema.safeParse({
    name: 'Zain Raza',
    email: 'zain@example.com',
    password: 'Password123!',
    confirmPassword: 'Password123!',
  });
  assert(validRegister.success === true, 'Valid registration data must pass');
  console.log('  PASS: registerSchema accepted valid account creation payload');

  const mismatchRegister = registerSchema.safeParse({
    name: 'Zain Raza',
    email: 'zain@example.com',
    password: 'Password123!',
    confirmPassword: 'DifferentPassword123!',
  });
  assert(mismatchRegister.success === false, 'Mismatched passwords must fail registration');
  console.log('  PASS: registerSchema rejected mismatched passwords');

  const defaultOnboarding = onboardingSchema.safeParse({});
  assert(defaultOnboarding.success === true, 'Onboarding schema defaults must succeed');
  assert(defaultOnboarding.data.currency === 'PKR', 'Default currency must be PKR');
  assert(defaultOnboarding.data.emergencyFundMonths === 6, 'Default emergency fund horizon must be 6 months');
  console.log('  PASS: onboardingSchema enforced PKR default and 6-month recommended horizon');

  console.log('\n============================================================');
  console.log('ALL PHASE 7.2 AUTHENTICATION & APP SHELL TESTS PASSED (0 failures)');
  console.log('============================================================');
}

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
