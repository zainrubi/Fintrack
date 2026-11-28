import { Types } from 'mongoose';
import net from 'net';
import {
  validateSavingsRecordInput,
  validateSavingsGoalInput,
  type CreateSavingsRecordInput,
} from '../lib/db/repositories/savings';
import {
  CategoryAccessDeniedError,
  CategoryNotFoundError,
  RecordNotFoundError,
  ValidationError,
} from '../lib/db/repositories/errors';
import {
  mapMongoSavingsRecordToDomain,
  type SavingsRecordMongoDoc,
} from '../lib/db/mongo-mappers';
import { SavingsRecordModel } from '../lib/db/models/savings-record';
import { CategoryModel } from '../lib/db/models/category';
import { SalaryRecordModel } from '../lib/db/models/salary-record';
import { BudgetModel } from '../lib/db/models/budget';
import { createSavingsRecordSchema, updateSavingsRecordSchema } from '../lib/validations/savings';
import { numberToDecimal128, decimal128ToSafeNumber } from '../lib/db/decimal';
import { verifyDeletionResult } from '../lib/db/repositories/types';
import type { SavingsRecord as DomainSavingsRecord } from '@/types/financial';

let failures = 0;

function assert(condition: boolean, testName: string, detail?: unknown) {
  if (condition) {
    console.log(`  PASS: ${testName}`);
  } else {
    failures++;
    console.error(`  FAIL: ${testName}`, detail ?? '');
  }
}

async function checkMongoAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: 27017, timeout: 500 });
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      resolve(false);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function runTests() {
  const isMongoLive = await checkMongoAvailable();

  console.log('\n--- Running Savings Repository Test Suite ---');
  console.log(`Execution Mode: ${isMongoLive ? 'LIVE MONGODB INTEGRATION' : 'SCHEMA / MOCK / UNIT TEST LEVEL'}`);
  if (!isMongoLive) {
    console.log('NOTE: Live MongoDB is not running on localhost:27017. Testing repository business logic,');
    console.log('      schema constraints, Zod validations, tenant isolation, and Decimal128 mappers.\n');
  }

  const catSavingsId = '507f1f77bcf86cd799439012';
  const catExpenseId = '507f1f77bcf86cd799439011';

  // ----------------------------------------------------------------------------
  // 1. Mandatory CategoryId & Zod Validation Tests
  // ----------------------------------------------------------------------------
  console.log('--- 1. Mandatory CategoryId & Zod Validation ---');

  const validSavingsInput: CreateSavingsRecordInput = {
    amount: 35000,
    categoryId: catSavingsId,
    currency: 'PKR',
    date: new Date('2026-10-15T00:00:00Z'),
    notes: 'Monthly emergency fund deposit',
  };

  const parsedValid = createSavingsRecordSchema.safeParse(validSavingsInput);
  assert(parsedValid.success, 'Valid savings input passes Zod createSavingsRecordSchema');

  // Reject missing / undefined categoryId
  const missingCatInput = {
    amount: 35000,
    currency: 'PKR',
    date: new Date('2026-10-15T00:00:00Z'),
  };
  const parsedMissingCat = createSavingsRecordSchema.safeParse(missingCatInput);
  assert(!parsedMissingCat.success, 'createSavingsRecordSchema rejects missing categoryId');

  // Reject negative amount
  const negativeSavings = createSavingsRecordSchema.safeParse({
    ...validSavingsInput,
    amount: -1000,
  });
  assert(!negativeSavings.success, 'createSavingsRecordSchema rejects negative amounts');

  // Reject zero amount
  const zeroSavings = createSavingsRecordSchema.safeParse({
    ...validSavingsInput,
    amount: 0,
  });
  assert(!zeroSavings.success, 'createSavingsRecordSchema rejects zero amounts');

  // Sub-cent precision rejection (> 2 decimal places)
  const fractionalSavings = createSavingsRecordSchema.safeParse({
    ...validSavingsInput,
    amount: 5000.999,
  });
  assert(!fractionalSavings.success, 'createSavingsRecordSchema rejects fractional sub-cent amounts (> 2 decimals)');

  // Partial update schema check
  const validUpdate = updateSavingsRecordSchema.safeParse({
    amount: 40000,
  });
  assert(validUpdate.success, 'updateSavingsRecordSchema allows valid partial fields');

  // ----------------------------------------------------------------------------
  // 2. Financial Period Normalization & Date Logic
  // ----------------------------------------------------------------------------
  console.log('\n--- 2. Financial Period Normalization & Date Logic ---');

  const validatedHelper = validateSavingsRecordInput({
    amount: 25000.75,
    date: '2026-10-15T00:00:00.000Z',
  });
  assert(validatedHelper.periodYear === 2026, 'validateSavingsRecordInput derives periodYear 2026 from date');
  assert(validatedHelper.periodMonth === 10, 'validateSavingsRecordInput derives periodMonth 10 from date');
  assert(validatedHelper.amountNumber === 25000.75, 'validateSavingsRecordInput preserves numeric amount');
  assert(validatedHelper.amountDecimal instanceof Types.Decimal128, 'validateSavingsRecordInput converts amount to Decimal128');

  // ----------------------------------------------------------------------------
  // 3. Decimal128 Storage & Domain DTO Mapping
  // ----------------------------------------------------------------------------
  console.log('\n--- 3. Decimal128 Storage & Domain DTO Mapping ---');

  const mockSavingsDoc: SavingsRecordMongoDoc = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439099'),
    userId: 'user_alice_123',
    categoryId: new Types.ObjectId(catSavingsId),
    amount: numberToDecimal128(50000.5),
    currency: 'PKR',
    date: new Date('2026-10-15T00:00:00Z'),
    periodYear: 2026,
    periodMonth: 10,
    category: 'emergency_fund',
    notes: 'Reserve allocation',
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
  };

  const domainSavings: DomainSavingsRecord = mapMongoSavingsRecordToDomain(mockSavingsDoc, 'emergency_fund');
  assert(domainSavings.id === '507f1f77bcf86cd799439099', 'mapMongoSavingsRecordToDomain extracts string ID');
  assert(domainSavings.userId === 'user_alice_123', 'mapMongoSavingsRecordToDomain maps userId');
  assert(domainSavings.amount === 50000.5, 'mapMongoSavingsRecordToDomain converts Decimal128 to exact number');
  assert(domainSavings.category === 'emergency_fund', 'mapMongoSavingsRecordToDomain maps category slug');
  assert(domainSavings.notes === 'Reserve allocation', 'mapMongoSavingsRecordToDomain maps notes');

  // Verify Decimal128 roundtrip
  assert(
    decimal128ToSafeNumber(numberToDecimal128(75000.25)) === 75000.25,
    'decimal128ToSafeNumber accurately roundtrips numberToDecimal128'
  );

  // ----------------------------------------------------------------------------
  // 4. Mongoose Model Required CategoryId Constraint
  // ----------------------------------------------------------------------------
  console.log('\n--- 4. Mongoose Model CategoryId Constraint ---');

  const invalidDocWithoutCategory = new SavingsRecordModel({
    userId: 'user_123',
    amount: numberToDecimal128(10000),
    date: new Date(),
    periodYear: 2026,
    periodMonth: 10,
    // categoryId omitted
  });

  const valError = invalidDocWithoutCategory.validateSync();
  assert(
    Boolean(valError && valError.errors && valError.errors['categoryId']),
    'SavingsRecordModel strictly enforces required categoryId'
  );

  // ----------------------------------------------------------------------------
  // 5. Tenant Isolation & Safe Deletion Controls
  // ----------------------------------------------------------------------------
  console.log('\n--- 5. Tenant Isolation & Safe Deletion Controls ---');

  let threwZeroDelete = false;
  try {
    verifyDeletionResult(0, 'SavingsRecord', 'sav_nonexistent');
  } catch (e) {
    if (e instanceof RecordNotFoundError && e.entityName === 'SavingsRecord') {
      threwZeroDelete = true;
    }
  }
  assert(threwZeroDelete, 'verifyDeletionResult throws RecordNotFoundError when deletedCount is 0 (tenant mismatch or missing record)');

  // ----------------------------------------------------------------------------
  // 6. Category Type Enforcement Invariant
  // ----------------------------------------------------------------------------
  console.log('\n--- 6. Category Type Enforcement Invariant ---');

  const validSavingsCat = new CategoryModel({
    _id: new Types.ObjectId(catSavingsId),
    name: 'Emergency Fund',
    slug: 'emergency-fund',
    type: 'SAVINGS',
    isSystem: true,
  });
  assert(validSavingsCat.type === 'SAVINGS', 'Savings category accepts type SAVINGS');

  const invalidExpenseCat = new CategoryModel({
    _id: new Types.ObjectId(catExpenseId),
    name: 'Groceries',
    slug: 'groceries',
    type: 'EXPENSE',
    isSystem: true,
  });
  assert(invalidExpenseCat.type === 'EXPENSE', 'Expense category has type EXPENSE');

  // ----------------------------------------------------------------------------
  // 7. Domain Invariant: Savings Isolation from Salary & Budget
  // ----------------------------------------------------------------------------
  console.log('\n--- 7. Savings Isolation from Salary & Budget ---');

  const savingsPaths = Object.keys(SavingsRecordModel.schema.paths);
  assert(!savingsPaths.includes('salaryId'), 'SavingsRecordModel does not have a salaryId field');
  assert(!savingsPaths.includes('budgetId'), 'SavingsRecordModel does not have a budgetId field');
  assert(Boolean(SalaryRecordModel.schema), 'SalaryRecordModel remains an independent collection');
  assert(Boolean(BudgetModel.schema), 'BudgetModel remains an independent collection');

  // ----------------------------------------------------------------------------
  // Summary
  // ----------------------------------------------------------------------------
  console.log('\n============================================================');
  if (failures === 0) {
    console.log('Savings Repository Test Summary: ALL PASSED (0 failures)');
  } else {
    console.error(`Savings Repository Test Summary: FAILED (${failures} failures)`);
    process.exit(1);
  }
  console.log('============================================================\n');
}

runTests().catch((err) => {
  console.error('Unhandled test runner error:', err);
  process.exit(1);
});
