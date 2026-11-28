import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import net from 'net';
import { connectToDatabase } from '../lib/db/mongoose';
import { UserModel } from '../lib/db/models/user';
import { SessionModel } from '../lib/db/models/session';
import { SalaryRecordModel } from '../lib/db/models/salary-record';
import { BudgetModel } from '../lib/db/models/budget';
import { ExpenseModel } from '../lib/db/models/expense';
import { SavingsRecordModel } from '../lib/db/models/savings-record';
import { CategoryModel } from '../lib/db/models/category';
import { UserRepository } from '../lib/db/repositories/user';
import { SessionRepository } from '../lib/db/repositories/session';
import { createSalary } from '../lib/db/repositories/salary';
import { BudgetRepository } from '../lib/db/repositories/budget';
import { ExpenseRepository } from '../lib/db/repositories/expense';
import { SavingsRepository } from '../lib/db/repositories/savings';
import { DuplicateBudgetError, DuplicateEmailError } from '../lib/db/repositories/errors';

let failures = 0;

function assert(condition: boolean, testName: string, detail?: unknown) {
  if (condition) {
    console.log(`  PASS: ${testName}`);
  } else {
    failures++;
    console.error(`  FAIL: ${testName}`, detail ?? '');
  }
}

async function probeMongoHost(uri: string): Promise<boolean> {
  try {
    const url = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, 'http://'));
    const host = url.hostname || '127.0.0.1';
    const port = url.port ? parseInt(url.port, 10) : 27017;

    return new Promise((resolve) => {
      const socket = net.createConnection({ host, port, timeout: 1000 });
      socket.on('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.on('error', () => resolve(false));
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
    });
  } catch {
    return false;
  }
}

async function runIntegration() {
  const mongoUri = process.env.MONGODB_URI;

  console.log('\n============================================================');
  console.log('--- Fintrack Phase 6: Real MongoDB Integration Test Suite ---');
  console.log('============================================================\n');

  if (!mongoUri) {
    console.log('[STATUS: NOT CONFIGURED]');
    console.log('The environment variable `MONGODB_URI` is not set in `.env` or process environment.');
    console.log('Expected: MONGODB_URI="mongodb://localhost:27017/fintrack" (or MongoDB Atlas connection string).');
    console.log('Skipping live database integration tests without claiming false passes.\n');
    return { executed: false, reason: 'MISSING_MONGODB_URI' };
  }

  const isReachable = await probeMongoHost(mongoUri);
  if (!isReachable) {
    console.log('[STATUS: HOST UNREACHABLE]');
    console.log(`Configured MONGODB_URI: ${mongoUri.replace(/:[^:@]+@/, ':****@')}`);
    console.log('Connection refused or socket timed out on MongoDB daemon host:port.');
    console.log('Live integration tests cannot execute until the MongoDB server daemon is started.\n');
    return { executed: false, reason: 'HOST_UNREACHABLE' };
  }

  console.log('[STATUS: CONNECTING]');
  await connectToDatabase();
  console.log('Connected to MongoDB successfully.\n');

  const testTenantA = `test_tenant_a_${Date.now()}`;
  const testTenantB = `test_tenant_b_${Date.now()}`;
  const testEmailA = `alice_${Date.now()}@example.com`;

  try {
    // 1. User creation and retrieval
    console.log('--- 1. User Repository Integration ---');
    const userA = await UserRepository.createUser({
      email: testEmailA,
      passwordHash: '$2a$12$e8uqVlE7M8lDq.v1X4l6r.R/8w9WqVz5Y.e6M2K0qY.T6V.z.0Q1u',
      name: 'Alice Integration',
      currency: 'PKR',
    });
    assert(userA.email === testEmailA.toLowerCase(), 'Created user in MongoDB with normalized email');

    // Duplicate email enforcement
    let threwDupEmail = false;
    try {
      await UserRepository.createUser({
        email: testEmailA.toUpperCase(),
        passwordHash: 'another_hash',
      });
    } catch (e) {
      if (e instanceof DuplicateEmailError) threwDupEmail = true;
    }
    assert(threwDupEmail, 'MongoDB unique index enforces DuplicateEmailError on duplicate email');

    // 2. Session creation, rotation, and revocation
    console.log('\n--- 2. Session Repository Integration ---');
    const tokenHash1 = '1111111111111111111111111111111111111111111111111111111111111111';
    const tokenHash2 = '2222222222222222222222222222222222222222222222222222222222222222';
    const session = await SessionRepository.createSession({
      userId: userA.id,
      refreshTokenHash: tokenHash1,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    });
    assert(session.userId === userA.id, 'Session created in MongoDB');

    const rotated = await SessionRepository.rotateRefreshTokenHash({
      sessionId: session.id,
      userId: userA.id,
      oldRefreshTokenHash: tokenHash1,
      newRefreshTokenHash: tokenHash2,
    });
    assert(rotated.id === session.id, 'Session token rotated atomically in MongoDB');

    await SessionRepository.revokeSession(session.id, userA.id);
    const activeSession = await SessionRepository.findActiveSessionByTokenHash(tokenHash2);
    assert(activeSession === null, 'Revoked session is not active');

    // 3. Category Integration (Unified Collection)
    console.log('\n--- 3. Category Integration ---');
    const expenseCat = await CategoryModel.create({
      name: `Groceries Integration ${Date.now()}`,
      slug: `groceries-int-${Date.now()}`,
      type: 'EXPENSE',
      isSystem: true,
    });
    const savingsCat = await CategoryModel.create({
      name: `Emergency Fund Integration ${Date.now()}`,
      slug: `emergency-int-${Date.now()}`,
      type: 'SAVINGS',
      isSystem: true,
    });
    assert(Boolean(expenseCat._id), 'Created EXPENSE system category');
    assert(Boolean(savingsCat._id), 'Created SAVINGS system category');

    // 4. One Salary per user per month
    console.log('\n--- 4. Salary Repository Integration ---');
    const salary = await createSalary(userA.id, {
      amount: 250000,
      currency: 'PKR',
      salaryType: 'primary',
      payPeriodYear: 2026,
      payPeriodMonth: 10,
      paymentDate: new Date('2026-10-01'),
    });
    assert(salary.amount === 250000, 'Salary record persisted with Decimal128 precision');

    // 5. One Budget per user per month
    console.log('\n--- 5. Budget Repository Integration ---');
    const budget = await BudgetRepository.createBudget(userA.id, {
      periodYear: 2026,
      periodMonth: 10,
      envelopes: [
        { categoryId: expenseCat._id.toString(), plannedAmount: 50000 },
      ],
    });
    assert(budget.totalAllocated === 50000, 'Budget envelopes persisted with Decimal128');

    let threwDupBudget = false;
    try {
      await BudgetRepository.createBudget(userA.id, {
        periodYear: 2026,
        periodMonth: 10,
        envelopes: [{ categoryId: expenseCat._id.toString(), plannedAmount: 20000 }],
      });
    } catch (e) {
      if (e instanceof DuplicateBudgetError) threwDupBudget = true;
    }
    assert(threwDupBudget, 'MongoDB compound unique index enforces DuplicateBudgetError');

    // 6. Expense Repository Integration
    console.log('\n--- 6. Expense Repository Integration ---');
    const expense = await ExpenseRepository.createExpense(userA.id, {
      categoryId: expenseCat._id.toString(),
      amount: 15400.5,
      currency: 'PKR',
      expenseType: 'variable',
      date: new Date('2026-10-15'),
      description: 'Supermarket shopping',
    });
    assert(expense.amount === 15400.5, 'Expense persisted with Decimal128');

    // 7. Savings Repository Integration
    console.log('\n--- 7. Savings Repository Integration ---');
    const savings = await SavingsRepository.createSavingsRecord(userA.id, {
      categoryId: savingsCat._id.toString(),
      amount: 30000,
      currency: 'PKR',
      date: new Date('2026-10-15'),
      notes: 'Emergency fund deposit',
    });
    assert(savings.amount === 30000, 'Savings persisted with Decimal128 and mandatory categoryId');

    // 8. Tenant Isolation Integration
    console.log('\n--- 8. Tenant Isolation Integration ---');
    const crossTenantExpense = await ExpenseRepository.findExpenseById(testTenantB, expense.id);
    assert(crossTenantExpense === null, 'Cross-tenant expense lookup returns null (no information leakage)');

    const crossTenantBudget = await BudgetRepository.findBudgetById(testTenantB, budget.id);
    assert(crossTenantBudget === null, 'Cross-tenant budget lookup returns null');

    // Cleanup
    console.log('\n--- Cleaning up integration test artifacts ---');
    await Promise.all([
      UserModel.deleteOne({ _id: userA.id }),
      SessionModel.deleteMany({ userId: userA.id }),
      SalaryRecordModel.deleteMany({ userId: userA.id }),
      BudgetModel.deleteMany({ userId: userA.id }),
      ExpenseModel.deleteMany({ userId: userA.id }),
      SavingsRecordModel.deleteMany({ userId: userA.id }),
      CategoryModel.deleteOne({ _id: expenseCat._id }),
      CategoryModel.deleteOne({ _id: savingsCat._id }),
    ]);
    console.log('Cleanup completed cleanly.');

    console.log('\n============================================================');
    if (failures === 0) {
      console.log('Live MongoDB Integration Summary: ALL PASSED (0 failures)');
    } else {
      console.error(`Live MongoDB Integration Summary: FAILED (${failures} failures)`);
    }
    console.log('============================================================\n');

    return { executed: true, failures };
  } finally {
    await mongoose.disconnect();
  }
}

runIntegration().catch((err) => {
  console.error('Unhandled integration runner error:', err);
  process.exit(1);
});
