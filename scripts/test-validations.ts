import {
  positiveMoneySchema,
  nonNegativeMoneySchema,
  financialPeriodSchema,
  createSalarySchema,
  createExpenseSchema,
  createSavingsRecordSchema,
  saveBudgetSchema,
} from '../lib/validations';

let failures = 0;

function assert(condition: boolean, testName: string, detail?: unknown) {
  if (condition) {
    console.log(`  PASS: ${testName}`);
  } else {
    failures++;
    console.error(`  FAIL: ${testName}`, detail ?? '');
  }
}

console.log('\n--- Running Zod Validation Unit Tests ---\n');

// 1. Money validation
const validMoney = positiveMoneySchema.safeParse(250000.5);
assert(validMoney.success, 'Valid positive money parses successfully');

const zeroMoney = positiveMoneySchema.safeParse(0);
assert(!zeroMoney.success, 'Zero positive money is rejected');

const negativeMoney = positiveMoneySchema.safeParse(-100);
assert(!negativeMoney.success, 'Negative money is rejected');

const nanMoney = positiveMoneySchema.safeParse(NaN);
assert(!nanMoney.success, 'NaN money is rejected');

const infMoney = positiveMoneySchema.safeParse(Infinity);
assert(!infMoney.success, 'Infinity money is rejected');

const subCentMoney = positiveMoneySchema.safeParse(100.999);
assert(!subCentMoney.success, 'Sub-cent precision (>2 decimals) is rejected');

const hugeMoney = positiveMoneySchema.safeParse(95_000_000_000_000);
assert(!hugeMoney.success, 'Exceeding 90T is rejected');

const validZeroPlanned = nonNegativeMoneySchema.safeParse(0);
assert(validZeroPlanned.success, 'Zero non-negative money is accepted');

// 2. Financial Period
const validPeriod = financialPeriodSchema.safeParse({ periodYear: 2026, periodMonth: 10 });
assert(validPeriod.success, 'Valid period 2026-10 passes');

const invalidMonth = financialPeriodSchema.safeParse({ periodYear: 2026, periodMonth: 13 });
assert(!invalidMonth.success, 'Month 13 is rejected');

const invalidYear = financialPeriodSchema.safeParse({ periodYear: 1850, periodMonth: 5 });
assert(!invalidYear.success, 'Year < 1900 is rejected');

// 3. Salary
const validSalary = createSalarySchema.safeParse({
  amount: 250000,
  currency: 'PKR',
  salaryType: 'primary',
  payPeriodYear: 2026,
  payPeriodMonth: 10,
  paymentDate: '2026-10-31',
  employerOrSource: 'Tech Corp',
});
assert(validSalary.success, 'Valid primary salary parses successfully');

const invalidSalaryType = createSalarySchema.safeParse({
  amount: 250000,
  salaryType: 'freelance',
  payPeriodYear: 2026,
  payPeriodMonth: 10,
  paymentDate: '2026-10-31',
});
assert(!invalidSalaryType.success, 'Non-primary salaryType is rejected in MVP');

// 4. Expense
const validExpense = createExpenseSchema.safeParse({
  amount: 15000,
  categoryId: '507f1f77bcf86cd799439011',
  currency: 'PKR',
  expenseType: 'fixed',
  date: '2026-10-05',
  description: 'Rent installment',
});
assert(validExpense.success, 'Valid expense parses successfully');

const invalidExpenseId = createExpenseSchema.safeParse({
  amount: 15000,
  categoryId: 'invalid-id',
  expenseType: 'fixed',
  date: '2026-10-05',
  description: 'Rent',
});
assert(!invalidExpenseId.success, 'Invalid categoryId format is rejected');

// 5. Savings
const validSavings = createSavingsRecordSchema.safeParse({
  amount: 50000,
  categoryId: '507f1f77bcf86cd799439012',
  date: '2026-10-01',
});
assert(validSavings.success, 'Valid savings record parses successfully');

// 6. Budget & Duplicate Envelopes
const validBudget = saveBudgetSchema.safeParse({
  periodYear: 2026,
  periodMonth: 10,
  envelopes: [
    { categoryId: '507f1f77bcf86cd799439011', plannedAmount: 50000 },
    { categoryId: '507f1f77bcf86cd799439012', plannedAmount: 30000 },
  ],
});
assert(validBudget.success, 'Valid budget with distinct envelopes parses successfully');

const duplicateBudget = saveBudgetSchema.safeParse({
  periodYear: 2026,
  periodMonth: 10,
  envelopes: [
    { categoryId: '507f1f77bcf86cd799439011', plannedAmount: 50000 },
    { categoryId: '507f1f77bcf86cd799439011', plannedAmount: 20000 },
  ],
});
assert(!duplicateBudget.success, 'Duplicate category in budget envelopes is rejected');

console.log(`\nValidation Test Summary: ${failures === 0 ? 'ALL PASSED (0 failures)' : `${failures} failures`}\n`);

if (failures > 0) {
  process.exit(1);
}

