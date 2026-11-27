import { Schema, Types } from 'mongoose';
import {
  UserModel,
  SessionModel,
  BudgetModel,
  SalaryRecordModel,
  ExpenseModel,
  SavingsRecordModel,
  CategoryModel,
} from '../lib/db/models';

let failures = 0;

function assert(condition: boolean, testName: string, detail?: unknown) {
  if (condition) {
    console.log(`  PASS: ${testName}`);
  } else {
    failures++;
    console.error(`  FAIL: ${testName}`, detail ?? '');
  }
}

console.log('\n--- Running Phase 6 Step 6.2 Model Verification Tests ---\n');

// 1. Model Registration Checks
assert(Boolean(UserModel?.schema), 'UserModel is registered with schema');
assert(Boolean(SessionModel?.schema), 'SessionModel is registered with schema');
assert(Boolean(BudgetModel?.schema), 'BudgetModel is registered with schema');
assert(Boolean(SalaryRecordModel?.schema), 'SalaryRecordModel is registered with schema');
assert(Boolean(ExpenseModel?.schema), 'ExpenseModel is registered with schema');
assert(Boolean(SavingsRecordModel?.schema), 'SavingsRecordModel is registered with schema');
assert(Boolean(CategoryModel?.schema), 'CategoryModel is registered with schema');

// 2. User Model Schema Requirements
const userPaths = UserModel.schema.paths;
assert(userPaths['email']?.options?.required, 'UserModel email is required');
assert(userPaths['passwordHash']?.options?.required, 'UserModel passwordHash is required');
assert(userPaths['currency']?.options?.default === 'PKR', 'UserModel currency defaults to PKR');
assert(userPaths['isOnboarded']?.options?.default === false, 'UserModel isOnboarded defaults to false');
assert(userPaths['failedLoginAttempts']?.options?.default === 0, 'UserModel failedLoginAttempts defaults to 0');
assert(userPaths['lockoutUntil'] !== undefined, 'UserModel lockoutUntil path exists');

// 3. Session Model Schema & TTL Index Requirements
const sessionPaths = SessionModel.schema.paths;
assert(sessionPaths['userId']?.options?.required, 'SessionModel userId is required');
assert(sessionPaths['refreshTokenHash']?.options?.required, 'SessionModel refreshTokenHash is required');
assert(sessionPaths['expiresAt']?.options?.required, 'SessionModel expiresAt is required');
assert(sessionPaths['isRevoked']?.options?.default === false, 'SessionModel isRevoked defaults to false');

const sessionIndexes = SessionModel.schema.indexes();
const ttlIndex = sessionIndexes.find(([idx, opts]) => idx.expiresAt === 1 && opts?.expireAfterSeconds === 0);
assert(Boolean(ttlIndex), 'SessionModel contains TTL index on expiresAt with expireAfterSeconds: 0');

const userRevokedIndex = sessionIndexes.find(([idx]) => idx.userId === 1 && idx.isRevoked === 1);
assert(Boolean(userRevokedIndex), 'SessionModel contains compound index on { userId: 1, isRevoked: 1 }');

const refreshHashIndex = sessionIndexes.find(([idx, opts]) => idx.refreshTokenHash === 1 && opts?.unique === true);
assert(Boolean(refreshHashIndex), 'SessionModel contains unique index on refreshTokenHash');

// 4. Budget Model Schema & Envelope Structure
const budgetPaths = BudgetModel.schema.paths;
assert(budgetPaths['userId']?.options?.required, 'BudgetModel userId is required');
assert(budgetPaths['periodYear']?.options?.required, 'BudgetModel periodYear is required');
assert(budgetPaths['periodMonth']?.options?.required, 'BudgetModel periodMonth is required');
assert(budgetPaths['totalAllocated']?.instance === 'Decimal128', 'BudgetModel totalAllocated is Decimal128');

const budgetIndexes = BudgetModel.schema.indexes();
const budgetUniqueIndex = budgetIndexes.find(
  ([idx, opts]) => idx.userId === 1 && idx.periodYear === 1 && idx.periodMonth === 1 && opts?.unique === true
);
assert(Boolean(budgetUniqueIndex), 'BudgetModel contains unique compound index on { userId: 1, periodYear: 1, periodMonth: 1 }');

// Test envelope validation
const catId1 = new Types.ObjectId();
const catId2 = new Types.ObjectId();
const validBudgetDoc = new BudgetModel({
  userId: 'usr_test_1',
  periodYear: 2026,
  periodMonth: 10,
  totalAllocated: Types.Decimal128.fromString('75000.00'),
  envelopes: [
    { categoryId: catId1, plannedAmount: Types.Decimal128.fromString('50000.00') },
    { categoryId: catId2, plannedAmount: Types.Decimal128.fromString('25000.00') },
  ],
});
const validBudgetErr = validBudgetDoc.validateSync();
assert(validBudgetErr === undefined, 'BudgetModel valid envelopes pass validation');

const duplicateBudgetDoc = new BudgetModel({
  userId: 'usr_test_1',
  periodYear: 2026,
  periodMonth: 10,
  totalAllocated: Types.Decimal128.fromString('75000.00'),
  envelopes: [
    { categoryId: catId1, plannedAmount: Types.Decimal128.fromString('50000.00') },
    { categoryId: catId1, plannedAmount: Types.Decimal128.fromString('25000.00') },
  ],
});
const duplicateBudgetErr = duplicateBudgetDoc.validateSync();
assert(Boolean(duplicateBudgetErr?.errors['envelopes']), 'BudgetModel rejects duplicate categoryId allocations within one budget');

// 5. SalaryRecord Uniqueness & Decimal128 Invariant
const salaryIndexes = SalaryRecordModel.schema.indexes();
const salaryUniqueIndex = salaryIndexes.find(
  ([idx, opts]) => idx.userId === 1 && idx.payPeriodYear === 1 && idx.payPeriodMonth === 1 && opts?.unique === true
);
assert(Boolean(salaryUniqueIndex), 'SalaryRecordModel contains unique compound index on { userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }');
assert(SalaryRecordModel.schema.paths['amount']?.instance === 'Decimal128', 'SalaryRecordModel amount path is Decimal128');

// 6. Category Partial Unique Indexes
const categoryIndexes = CategoryModel.schema.indexes();
const systemCategoryIndex = categoryIndexes.find(
  ([idx, opts]) => idx.slug === 1 && idx.type === 1 && opts?.unique === true && opts?.partialFilterExpression?.isSystem === true
);
assert(Boolean(systemCategoryIndex), 'CategoryModel has partial unique index for system categories');

const customCategoryIndex = categoryIndexes.find(
  ([idx, opts]) =>
    idx.userId === 1 &&
    idx.slug === 1 &&
    idx.type === 1 &&
    opts?.unique === true &&
    opts?.partialFilterExpression?.isSystem === false &&
    opts?.partialFilterExpression?.userId?.['$type'] === 'string'
);
assert(Boolean(customCategoryIndex), 'CategoryModel has partial unique index for user custom categories');

// 7. Expense and SavingsRecord Category Reference Types
assert(ExpenseModel.schema.paths['categoryId']?.options?.type === Schema.Types.ObjectId, 'ExpenseModel categoryId is Schema.Types.ObjectId');
assert(ExpenseModel.schema.paths['categoryId']?.options?.ref === 'Category', 'ExpenseModel categoryId references Category');
assert(SavingsRecordModel.schema.paths['categoryId']?.options?.type === Schema.Types.ObjectId, 'SavingsRecordModel categoryId is Schema.Types.ObjectId');
assert(SavingsRecordModel.schema.paths['categoryId']?.options?.ref === 'Category', 'SavingsRecordModel categoryId references Category');

console.log(`\nModel Verification Summary: ${failures === 0 ? 'ALL PASSED (0 failures)' : `${failures} failures`}\n`);

if (failures > 0) {
  process.exit(1);
}
