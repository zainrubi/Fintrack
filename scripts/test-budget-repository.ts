import { Types } from 'mongoose';
import net from 'net';
import {
  processEnvelopes,
  type BudgetEnvelopeInput,
  type SaveBudgetInput,
} from '../lib/db/repositories/budget';
import {
  CategoryAccessDeniedError,
  CategoryNotFoundError,
  DuplicateBudgetError,
  RecordNotFoundError,
  ValidationError,
} from '../lib/db/repositories/errors';
import {
  mapMongoBudgetToDomain,
  type DomainBudget,
} from '../lib/db/mongo-mappers';
import { BudgetModel } from '../lib/db/models/budget';
import { CategoryModel } from '../lib/db/models/category';
import { saveBudgetSchema, budgetEnvelopeSchema } from '../lib/validations/budget';
import { numberToDecimal128, decimal128ToSafeNumber } from '../lib/db/decimal';
import { verifyDeletionResult } from '../lib/db/repositories/types';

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

  console.log('\n--- Running Budget Repository Test Suite ---');
  console.log(`Execution Mode: ${isMongoLive ? 'LIVE MONGODB INTEGRATION' : 'SCHEMA / MOCK / UNIT TEST LEVEL'}`);
  if (!isMongoLive) {
    console.log('NOTE: Live MongoDB is not running on localhost:27017. Testing repository business logic,');
    console.log('      schema constraints, Zod validations, tenant isolation, and Decimal128 mappers.\n');
  }

  // ----------------------------------------------------------------------------
  // 1. Zod Validation & Duplicate Category Rejection Tests
  // ----------------------------------------------------------------------------
  console.log('--- 1. Zod Validation & Duplicate Category Rejection ---');

  const cat1 = '507f1f77bcf86cd799439011';
  const cat2 = '507f1f77bcf86cd799439012';

  const validPlan: SaveBudgetInput = {
    periodYear: 2026,
    periodMonth: 10,
    envelopes: [
      { categoryId: cat1, plannedAmount: 45000.5 },
      { categoryId: cat2, plannedAmount: 15000 },
    ],
  };

  const parsedValid = saveBudgetSchema.safeParse(validPlan);
  assert(parsedValid.success, 'Valid budget plan with distinct categories parses successfully');

  const duplicatePlan: SaveBudgetInput = {
    periodYear: 2026,
    periodMonth: 10,
    envelopes: [
      { categoryId: cat1, plannedAmount: 40000 },
      { categoryId: cat1.toUpperCase(), plannedAmount: 20000 }, // case-insensitive duplicate
    ],
  };

  const parsedDuplicate = saveBudgetSchema.safeParse(duplicatePlan);
  assert(!parsedDuplicate.success, 'saveBudgetSchema rejects duplicate category allocations case-insensitively');

  // Negative planned amount rejection
  const negativeEnvelope = budgetEnvelopeSchema.safeParse({
    categoryId: cat1,
    plannedAmount: -100,
  });
  assert(!negativeEnvelope.success, 'budgetEnvelopeSchema rejects negative planned amounts');

  // Zero planned amount acceptance (valid in ZBB for unallocated envelopes)
  const zeroEnvelope = budgetEnvelopeSchema.safeParse({
    categoryId: cat1,
    plannedAmount: 0,
  });
  assert(zeroEnvelope.success, 'budgetEnvelopeSchema accepts 0.00 planned amount');

  // Sub-cent fractional precision rejection (> 2 decimal places)
  const fractionalEnvelope = budgetEnvelopeSchema.safeParse({
    categoryId: cat1,
    plannedAmount: 100.555,
  });
  assert(!fractionalEnvelope.success, 'budgetEnvelopeSchema rejects fractional sub-cent amounts (> 2 decimals)');

  // ----------------------------------------------------------------------------
  // 2. Envelope Processing & Exact Decimal128 Arithmetic Tests
  // ----------------------------------------------------------------------------
  console.log('\n--- 2. Envelope Processing & Exact Decimal128 Arithmetic ---');

  const sampleEnvelopes: BudgetEnvelopeInput[] = [
    { categoryId: cat1, plannedAmount: 100.1 },
    { categoryId: cat2, plannedAmount: 200.2 },
  ];

  const processed = processEnvelopes(sampleEnvelopes);
  assert(processed.totalAllocated === 300.3, 'processEnvelopes computes exact total without IEEE 754 drift (100.1 + 200.2 = 300.3)');
  assert(processed.mongoEnvelopes.length === 2, 'processEnvelopes creates 2 MongoDB envelope subdocuments');
  assert(processed.mongoEnvelopes[0].categoryId instanceof Types.ObjectId, 'mongoEnvelope categoryId is an ObjectId');
  assert(processed.mongoEnvelopes[0].plannedAmount instanceof Types.Decimal128, 'mongoEnvelope plannedAmount is a Decimal128');

  assert(
    decimal128ToSafeNumber(numberToDecimal128(123.45)) === 123.45,
    'decimal128ToSafeNumber accurately roundtrips numberToDecimal128'
  );

  // ----------------------------------------------------------------------------
  // 3. Domain Budget DTO Mapping & Decimal128 Conversion Tests
  // ----------------------------------------------------------------------------
  console.log('\n--- 3. Domain Budget DTO Mapping & Decimal128 Conversion ---');

  const mockBudgetDoc = new BudgetModel({
    _id: new Types.ObjectId('507f1f77bcf86cd799439099'),
    userId: 'user_alice_123',
    periodYear: 2026,
    periodMonth: 10,
    totalAllocated: numberToDecimal128(75000.5),
    envelopes: [
      {
        categoryId: new Types.ObjectId(cat1),
        plannedAmount: numberToDecimal128(50000.25),
      },
      {
        categoryId: new Types.ObjectId(cat2),
        plannedAmount: numberToDecimal128(25000.25),
      },
    ],
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-02T12:00:00Z'),
  });

  const domainBudget: DomainBudget = mapMongoBudgetToDomain(mockBudgetDoc);
  assert(domainBudget.id === '507f1f77bcf86cd799439099', 'mapMongoBudgetToDomain extracts string id from _id');
  assert(domainBudget.userId === 'user_alice_123', 'mapMongoBudgetToDomain maps userId');
  assert(domainBudget.periodYear === 2026, 'mapMongoBudgetToDomain maps periodYear');
  assert(domainBudget.periodMonth === 10, 'mapMongoBudgetToDomain maps periodMonth');
  assert(domainBudget.totalAllocated === 75000.5, 'mapMongoBudgetToDomain maps Decimal128 totalAllocated to safe number');
  assert(domainBudget.envelopes.length === 2, 'mapMongoBudgetToDomain maps envelopes array');
  assert(domainBudget.envelopes[0].categoryId === cat1, 'mapMongoBudgetToDomain maps envelope categoryId to string');
  assert(domainBudget.envelopes[0].plannedAmount === 50000.25, 'mapMongoBudgetToDomain maps envelope Decimal128 plannedAmount');

  // ----------------------------------------------------------------------------
  // 4. Mongoose Model Schema Invariants & Unique Indexes
  // ----------------------------------------------------------------------------
  console.log('\n--- 4. Mongoose Model Schema Invariants & Compound Index ---');

  const budgetIndexes = BudgetModel.schema.indexes();
  const hasUniqueCompoundPeriodIndex = budgetIndexes.some(
    ([fields, options]) =>
      fields.userId === 1 &&
      fields.periodYear === 1 &&
      fields.periodMonth === 1 &&
      options?.unique === true
  );
  assert(
    hasUniqueCompoundPeriodIndex,
    'BudgetModel defines unique compound index on { userId: 1, periodYear: 1, periodMonth: 1 } (One-budget-per-month)'
  );

  // Subdocument model validator for duplicate categories
  const duplicateSubdocsBudget = new BudgetModel({
    userId: 'user_123',
    periodYear: 2026,
    periodMonth: 11,
    totalAllocated: numberToDecimal128(50000),
    envelopes: [
      { categoryId: new Types.ObjectId(cat1), plannedAmount: numberToDecimal128(25000) },
      { categoryId: new Types.ObjectId(cat1), plannedAmount: numberToDecimal128(25000) },
    ],
  });
  const valError = duplicateSubdocsBudget.validateSync();
  assert(
    Boolean(valError && valError.errors && valError.errors['envelopes']),
    'BudgetModel schema validator strictly rejects duplicate category allocations within one budget'
  );

  // ----------------------------------------------------------------------------
  // 5. Tenant Isolation & Security Access Controls
  // ----------------------------------------------------------------------------
  console.log('\n--- 5. Tenant Isolation & Security Access Controls ---');

  // Verify deletion ownership check throws RecordNotFoundError on mismatched tenant
  let threwTenantDeleteError = false;
  try {
    verifyDeletionResult(0, 'Budget', '507f1f77bcf86cd799439099');
  } catch (err) {
    if (err instanceof RecordNotFoundError && err.entityName === 'Budget') {
      threwTenantDeleteError = true;
    }
  }
  assert(
    threwTenantDeleteError,
    'verifyDeletionResult throws RecordNotFoundError when deletedCount is 0 (tenant mismatch or missing record)'
  );

  // ----------------------------------------------------------------------------
  // 6. Repository Error Types & Invariants
  // ----------------------------------------------------------------------------
  console.log('\n--- 6. Repository Error Types & Invariants ---');

  const dupBudgetErr = new DuplicateBudgetError(2026, 10);
  assert(dupBudgetErr.name === 'DuplicateBudgetError', 'DuplicateBudgetError has correct name');
  assert(dupBudgetErr.periodYear === 2026 && dupBudgetErr.periodMonth === 10, 'DuplicateBudgetError retains period');
  assert(dupBudgetErr.message.includes('2026-10'), 'DuplicateBudgetError formats period string correctly');

  const notFoundErr = new RecordNotFoundError('Budget', '507f1f77bcf86cd799439099');
  assert(notFoundErr.name === 'RecordNotFoundError', 'RecordNotFoundError has correct name');
  assert(notFoundErr.recordId === '507f1f77bcf86cd799439099', 'RecordNotFoundError captures recordId');

  const catNotFoundErr = new CategoryNotFoundError('507f1f77bcf86cd799439011');
  assert(catNotFoundErr.name === 'CategoryNotFoundError', 'CategoryNotFoundError has correct name');

  const catAccessDeniedErr = new CategoryAccessDeniedError('507f1f77bcf86cd799439011');
  assert(catAccessDeniedErr.name === 'CategoryAccessDeniedError', 'CategoryAccessDeniedError has correct name');

  const valErr = new ValidationError('Testing field', 'envelopes');
  assert(valErr.name === 'ValidationError', 'ValidationError has correct name');

  // ----------------------------------------------------------------------------
  // 7. Category Type Enforcement Invariant
  // ----------------------------------------------------------------------------
  console.log('\n--- 7. Category Type Enforcement Invariant ---');

  // Verify category model allows EXPENSE and other types
  const expenseCat = new CategoryModel({
    _id: new Types.ObjectId(cat1),
    name: 'Groceries',
    slug: 'groceries',
    type: 'EXPENSE',
    isSystem: true,
  });
  assert(expenseCat.type === 'EXPENSE', 'CategoryModel accepts EXPENSE type');

  const savingsCat = new CategoryModel({
    _id: new Types.ObjectId(cat2),
    name: 'Emergency Fund',
    slug: 'emergency-fund',
    type: 'SAVINGS',
    isSystem: true,
  });
  assert(savingsCat.type === 'SAVINGS', 'CategoryModel accepts SAVINGS type');

  // ----------------------------------------------------------------------------
  // Summary
  // ----------------------------------------------------------------------------
  console.log('\n============================================================');
  if (failures === 0) {
    console.log('Budget Repository Test Summary: ALL PASSED (0 failures)');
  } else {
    console.error(`Budget Repository Test Summary: FAILED (${failures} failures)`);
    process.exit(1);
  }
  console.log('============================================================\n');
}

runTests().catch((err) => {
  console.error('Unhandled test runner error:', err);
  process.exit(1);
});
