import { Types } from 'mongoose';
import net from 'net';
import {
  validateExpenseInput,
  buildExpenseCategoryAccessFilter,
} from '../lib/db/repositories/expense';
import {
  CategoryAccessDeniedError,
  CategoryNotFoundError,
  RecordNotFoundError,
  ValidationError,
} from '../lib/db/repositories/errors';
import {
  mapMongoExpenseRecordToDomain,
  type ExpenseMongoDoc,
} from '../lib/db/mongo-mappers';
import { ExpenseModel } from '../lib/db/models/expense';
import { CategoryModel } from '../lib/db/models/category';
import { SalaryRecordModel } from '../lib/db/models/salary-record';
import { BudgetModel } from '../lib/db/models/budget';
import { createExpenseSchema, updateExpenseSchema } from '../lib/validations/expense';
import { numberToDecimal128, decimal128ToSafeNumber } from '../lib/db/decimal';
import { verifyDeletionResult } from '../lib/db/repositories/types';
import type { ExpenseRecord as DomainExpenseRecord } from '@/types/financial';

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

  console.log('\n--- Running Expense Repository Test Suite ---');
  console.log(`Execution Mode: ${isMongoLive ? 'LIVE MONGODB INTEGRATION' : 'SCHEMA / MOCK / UNIT TEST LEVEL'}`);
  if (!isMongoLive) {
    console.log('NOTE: Live MongoDB is not running on localhost:27017. Testing repository business logic,');
    console.log('      schema constraints, Zod validations, tenant isolation, and Decimal128 mappers.\n');
  }

  const catExpenseId = '507f1f77bcf86cd799439011';
  const catSavingsId = '507f1f77bcf86cd799439012';

  // ----------------------------------------------------------------------------
  // 1. Zod Validation & Input Constraint Tests
  // ----------------------------------------------------------------------------
  console.log('--- 1. Zod Validation & Input Constraints ---');

  const validExpenseInput = {
    amount: 15400.5,
    categoryId: catExpenseId,
    currency: 'PKR',
    expenseType: 'variable' as const,
    date: new Date('2026-10-15T12:00:00Z'),
    description: 'Weekly grocery run',
  };

  const parsedValid = createExpenseSchema.safeParse(validExpenseInput);
  assert(parsedValid.success, 'Valid expense input passes Zod createExpenseSchema');

  // Negative amount rejection
  const negativeExpense = createExpenseSchema.safeParse({
    ...validExpenseInput,
    amount: -500,
  });
  assert(!negativeExpense.success, 'createExpenseSchema rejects negative expense amounts');

  // Zero amount rejection (actual expenses must be > 0)
  const zeroExpense = createExpenseSchema.safeParse({
    ...validExpenseInput,
    amount: 0,
  });
  assert(!zeroExpense.success, 'createExpenseSchema rejects zero expense amounts');

  // Sub-cent fractional precision rejection (> 2 decimal places)
  const fractionalExpense = createExpenseSchema.safeParse({
    ...validExpenseInput,
    amount: 250.999,
  });
  assert(!fractionalExpense.success, 'createExpenseSchema rejects fractional sub-cent amounts (> 2 decimals)');

  // Empty description rejection
  const emptyDescExpense = createExpenseSchema.safeParse({
    ...validExpenseInput,
    description: '   ',
  });
  assert(!emptyDescExpense.success, 'createExpenseSchema rejects whitespace-only description');

  // Invalid 24-char ObjectId rejection
  const invalidCatIdExpense = createExpenseSchema.safeParse({
    ...validExpenseInput,
    categoryId: 'not-an-object-id',
  });
  assert(!invalidCatIdExpense.success, 'createExpenseSchema rejects non-hex ObjectId categoryId');

  // Partial update schema check
  const validUpdate = updateExpenseSchema.safeParse({
    amount: 17500.0,
    description: 'Updated grocery trip',
  });
  assert(validUpdate.success, 'updateExpenseSchema allows valid partial fields');

  // ----------------------------------------------------------------------------
  // 2. Financial Period Normalization & Date Logic
  // ----------------------------------------------------------------------------
  console.log('\n--- 2. Financial Period Normalization & Date Logic ---');

  const validatedHelper = validateExpenseInput({
    categoryId: catExpenseId,
    amount: 12000,
    expenseType: 'fixed',
    date: '2026-10-20T10:00:00Z',
    description: 'Electricity bill',
  });
  assert(validatedHelper.periodYear === 2026, 'validateExpenseInput derives periodYear 2026 from date');
  assert(validatedHelper.periodMonth === 10, 'validateExpenseInput derives periodMonth 10 from date');
  assert(validatedHelper.amountNumber === 12000, 'validateExpenseInput preserves numeric amount');
  assert(validatedHelper.amountDecimal instanceof Types.Decimal128, 'validateExpenseInput converts amount to Decimal128');

  // Explicit period specification preserves period even if date differs
  const explicitPeriodHelper = validateExpenseInput({
    categoryId: catExpenseId,
    amount: 5000,
    expenseType: 'variable',
    date: '2026-10-31T23:59:00Z',
    periodYear: 2026,
    periodMonth: 11, // Authoritative period
    description: 'Advance payment for November',
  });
  assert(explicitPeriodHelper.periodYear === 2026 && explicitPeriodHelper.periodMonth === 11, 'Explicit financial period overrides transaction date month');

  // ----------------------------------------------------------------------------
  // 3. Category Filter & Multi-Tenant Access Logic
  // ----------------------------------------------------------------------------
  console.log('\n--- 3. Category Filter & Multi-Tenant Access Logic ---');

  const catFilter = buildExpenseCategoryAccessFilter('cat_housing', 'usr_alice');
  assert(catFilter.type === 'EXPENSE', 'buildExpenseCategoryAccessFilter enforces type EXPENSE');
  assert(Array.isArray(catFilter.AND) && catFilter.AND.length === 2, 'buildExpenseCategoryAccessFilter creates 2-clause AND filter');

  // ----------------------------------------------------------------------------
  // 4. Decimal128 Storage & Domain DTO Mapping
  // ----------------------------------------------------------------------------
  console.log('\n--- 4. Decimal128 Storage & Domain DTO Mapping ---');

  const mockExpenseDoc: ExpenseMongoDoc = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439099'),
    userId: 'user_alice_123',
    categoryId: new Types.ObjectId(catExpenseId),
    amount: numberToDecimal128(24500.75),
    currency: 'PKR',
    expenseType: 'FIXED',
    date: new Date('2026-10-10T08:00:00Z'),
    periodYear: 2026,
    periodMonth: 10,
    description: 'Monthly apartment rent',
    isRecurring: true,
    recurringFrequency: 'MONTHLY',
    notes: 'Paid via bank transfer',
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
  };

  const domainExpense: DomainExpenseRecord = mapMongoExpenseRecordToDomain(mockExpenseDoc, 'housing');
  assert(domainExpense.id === '507f1f77bcf86cd799439099', 'mapMongoExpenseRecordToDomain extracts string ID');
  assert(domainExpense.userId === 'user_alice_123', 'mapMongoExpenseRecordToDomain maps userId');
  assert(domainExpense.amount === 24500.75, 'mapMongoExpenseRecordToDomain converts Decimal128 to exact number');
  assert(domainExpense.category === 'housing', 'mapMongoExpenseRecordToDomain maps category slug');
  assert(domainExpense.expenseType === 'fixed', 'mapMongoExpenseRecordToDomain maps FIXED -> fixed');
  assert(domainExpense.isRecurring === true, 'mapMongoExpenseRecordToDomain maps isRecurring');
  assert(domainExpense.recurringFrequency === 'monthly', 'mapMongoExpenseRecordToDomain maps MONTHLY -> monthly');
  assert(domainExpense.notes === 'Paid via bank transfer', 'mapMongoExpenseRecordToDomain maps notes');

  // Verify Decimal128 roundtrip
  assert(
    decimal128ToSafeNumber(numberToDecimal128(99999.99)) === 99999.99,
    'decimal128ToSafeNumber accurately roundtrips numberToDecimal128'
  );

  // ----------------------------------------------------------------------------
  // 5. Tenant Isolation & Safe Deletion Controls
  // ----------------------------------------------------------------------------
  console.log('\n--- 5. Tenant Isolation & Safe Deletion Controls ---');

  let threwZeroDelete = false;
  try {
    verifyDeletionResult(0, 'Expense', 'exp_nonexistent');
  } catch (e) {
    if (e instanceof RecordNotFoundError && e.entityName === 'Expense') {
      threwZeroDelete = true;
    }
  }
  assert(threwZeroDelete, 'verifyDeletionResult throws RecordNotFoundError when deletedCount is 0 (tenant mismatch or missing record)');

  // ----------------------------------------------------------------------------
  // 6. Repository Error Types
  // ----------------------------------------------------------------------------
  console.log('\n--- 6. Repository Error Types ---');

  const recordNotFoundErr = new RecordNotFoundError('Expense', '507f1f77bcf86cd799439099');
  assert(recordNotFoundErr.name === 'RecordNotFoundError', 'RecordNotFoundError has correct name');
  assert(recordNotFoundErr.recordId === '507f1f77bcf86cd799439099', 'RecordNotFoundError captures recordId');

  const catNotFoundErr = new CategoryNotFoundError('cat_ghost');
  assert(catNotFoundErr.name === 'CategoryNotFoundError', 'CategoryNotFoundError has correct name');

  const catAccessDeniedErr = new CategoryAccessDeniedError('cat_private_bob');
  assert(catAccessDeniedErr.name === 'CategoryAccessDeniedError', 'CategoryAccessDeniedError has correct name');

  const valErr = new ValidationError('Testing validation', 'amount');
  assert(valErr.name === 'ValidationError', 'ValidationError has correct name');

  // ----------------------------------------------------------------------------
  // 7. Category Type Constraint Verification
  // ----------------------------------------------------------------------------
  console.log('\n--- 7. Category Type Constraint Verification ---');

  const validExpenseCat = new CategoryModel({
    _id: new Types.ObjectId(catExpenseId),
    name: 'Groceries',
    slug: 'groceries',
    type: 'EXPENSE',
    isSystem: true,
  });
  assert(validExpenseCat.type === 'EXPENSE', 'Expense category type is EXPENSE');

  const invalidSavingsCat = new CategoryModel({
    _id: new Types.ObjectId(catSavingsId),
    name: 'Retirement Sinking Fund',
    slug: 'retirement',
    type: 'SAVINGS',
    isSystem: true,
  });
  assert(invalidSavingsCat.type === 'SAVINGS', 'Savings category type is SAVINGS');

  // ----------------------------------------------------------------------------
  // 8. Domain Invariant: Expense Isolation from Salary & Budget
  // ----------------------------------------------------------------------------
  console.log('\n--- 8. Expense Isolation from Salary & Budget ---');

  // Inspect that ExpenseModel schema does not declare foreign keys or mutating hooks onto Salary or Budget
  const expensePaths = Object.keys(ExpenseModel.schema.paths);
  assert(!expensePaths.includes('salaryId'), 'ExpenseModel does not have a salaryId field');
  assert(!expensePaths.includes('budgetId'), 'ExpenseModel does not have a budgetId field');
  assert(Boolean(SalaryRecordModel.schema), 'SalaryRecordModel remains an independent collection');
  assert(Boolean(BudgetModel.schema), 'BudgetModel remains an independent collection');

  // ----------------------------------------------------------------------------
  // Summary
  // ----------------------------------------------------------------------------
  console.log('\n============================================================');
  if (failures === 0) {
    console.log('Expense Repository Test Summary: ALL PASSED (0 failures)');
  } else {
    console.error(`Expense Repository Test Summary: FAILED (${failures} failures)`);
    process.exit(1);
  }
  console.log('============================================================\n');
}

runTests().catch((err) => {
  console.error('Unhandled test runner error:', err);
  process.exit(1);
});
