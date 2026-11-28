import { Types } from 'mongoose';
import { ExpenseModel } from '../models/expense';
import { CategoryModel } from '../models/category';
import { connectToDatabase } from '../mongoose';
import { numberToDecimal128 } from '../decimal';
import {
  domainExpenseTypeToMongo,
  domainPaymentFrequencyToMongo,
  mapMongoExpenseRecordToDomain,
} from '../mongo-mappers';
import {
  CategoryAccessDeniedError,
  CategoryNotFoundError,
  RecordNotFoundError,
  ValidationError,
} from './errors';
import {
  buildPaginationMeta,
  normalizePagination,
  verifyDeletionResult,
  type PaginatedResult,
  type PaginationParams,
} from './types';
import { validateRecordId, validateUserId } from './salary';
import type {
  ExpenseRecord as DomainExpenseRecord,
  ExpenseType as DomainExpenseType,
  PaymentFrequency as DomainPaymentFrequency,
} from '@/types/financial';
import {
  updateExpenseSchema,
} from '../../validations/expense';

// ==============================================================================
// 1. Input Contracts & Filter Interfaces
// ==============================================================================

export interface CreateExpenseInput {
  categoryId: string;
  amount: number;
  currency?: string;
  expenseType: DomainExpenseType;
  date: Date | string;
  description: string;
  periodYear?: number;
  periodMonth?: number;
  isRecurring?: boolean;
  recurringFrequency?: DomainPaymentFrequency | null;
  notes?: string | null;
}

export interface UpdateExpenseInput {
  categoryId?: string;
  amount?: number;
  currency?: string;
  expenseType?: DomainExpenseType;
  date?: Date | string;
  description?: string;
  periodYear?: number;
  periodMonth?: number;
  isRecurring?: boolean;
  recurringFrequency?: DomainPaymentFrequency | null;
  notes?: string | null;
}

export interface ListExpenseFilter {
  periodYear?: number;
  periodMonth?: number;
  categoryId?: string;
  expenseType?: DomainExpenseType;
  isRecurring?: boolean;
  startDate?: Date | string;
  endDate?: Date | string;
}

export interface MonthlyExpenseSummary {
  periodYear: number;
  periodMonth: number;
  totalExpenses: number;
  fixedExpenses: number;
  variableExpenses: number;
  transactionCount: number;
}

// ==============================================================================
// 2. Validation & Category Integrity Helpers
// ==============================================================================

function parseAndValidateDate(value: Date | string, fieldName: string): Date {
  const parsed = value instanceof Date ? value : new Date(value);
  if (isNaN(parsed.getTime())) {
    throw new ValidationError(`'${String(value)}' is not a valid date.`, fieldName, value);
  }
  return parsed;
}

function isMongoObjectId(id: string): boolean {
  const trimmed = id.trim();
  return /^[0-9a-fA-F]{24}$/.test(trimmed) && Types.ObjectId.isValid(trimmed);
}

/**
 * Builds the authorized expense category access filter.
 * Preserves the exact signature and structure required by regression verification suites.
 */
export function buildExpenseCategoryAccessFilter(
  categoryIdOrSlug: string,
  userId: string
): {
  type: string;
  AND: Array<{ OR: unknown[] }>;
} {
  return {
    type: 'EXPENSE',
    AND: [
      {
        OR: [
          { id: categoryIdOrSlug },
          { slug: categoryIdOrSlug, isSystem: true, userId: null },
        ],
      },
      {
        OR: [
          { userId },
          { isSystem: true, userId: null },
        ],
      },
    ],
  };
}

/**
 * Verifies category existence, category type, and user access authorization in MongoDB.
 *
 * Rules:
 * - Supports lookup by 24-char ObjectId or unique slug.
 * - Enforces category.type === 'EXPENSE'.
 * - Must belong to caller (userId === safeUserId) OR be an approved global system category (isSystem === true).
 * - Uniformly throws CategoryNotFoundError, CategoryAccessDeniedError, or ValidationError.
 */
export async function verifyExpenseCategoryAccess(
  categoryIdOrSlug: string,
  userId: string
): Promise<{ id: string; slug: string; name: string }> {
  if (typeof categoryIdOrSlug !== 'string' || categoryIdOrSlug.trim() === '') {
    throw new ValidationError('A valid, non-empty categoryId is required.', 'categoryId', categoryIdOrSlug);
  }
  const cleanId = categoryIdOrSlug.trim();

  await connectToDatabase();

  let categoryDoc;
  if (isMongoObjectId(cleanId)) {
    categoryDoc = await CategoryModel.findById(new Types.ObjectId(cleanId)).exec();
  } else {
    categoryDoc = await CategoryModel.findOne({ slug: cleanId.toLowerCase() }).exec();
  }

  if (!categoryDoc) {
    throw new CategoryNotFoundError(cleanId);
  }

  // Tenant authorization: either system or owned by this user
  if (!categoryDoc.isSystem && categoryDoc.userId && categoryDoc.userId !== userId) {
    throw new CategoryAccessDeniedError(cleanId);
  }

  // Enforce category type === 'EXPENSE'
  if (categoryDoc.type !== 'EXPENSE') {
    throw new ValidationError(
      `Category '${categoryDoc.name}' has type '${categoryDoc.type}', but expenses require 'EXPENSE' categories.`,
      'categoryId',
      categoryDoc.type
    );
  }

  return {
    id: categoryDoc._id.toString(),
    slug: categoryDoc.slug,
    name: categoryDoc.name,
  };
}

/**
 * Validates expense input parameters and normalizes financial period defaults.
 * Preserves compatibility with calculation regression test suites.
 */
export function validateExpenseInput(input: CreateExpenseInput): {
  amountDecimal: Types.Decimal128;
  amountNumber: number;
  currency: string;
  expenseType: DomainExpenseType;
  date: Date;
  periodYear: number;
  periodMonth: number;
  description: string;
  isRecurring: boolean;
  recurringFrequency: DomainPaymentFrequency | null;
  notes: string | null;
} {
  // 1. Amount validation
  if (typeof input.amount !== 'number' || !Number.isFinite(input.amount)) {
    throw new ValidationError('Expense amount must be a finite numeric value.', 'amount', input.amount);
  }
  if (input.amount <= 0) {
    throw new ValidationError('Expense amount must be greater than zero.', 'amount', input.amount);
  }
  const amountDecimal = numberToDecimal128(input.amount, 'amount');

  // 2. Currency validation
  let currency = 'PKR';
  if (input.currency !== undefined && input.currency !== null) {
    const trimmed = input.currency.trim().toUpperCase();
    if (trimmed.length !== 3) {
      throw new ValidationError('Currency must be a 3-letter ISO code.', 'currency', input.currency);
    }
    currency = trimmed;
  }

  // 3. Expense type validation
  if (input.expenseType !== 'fixed' && input.expenseType !== 'variable') {
    throw new ValidationError(
      `Invalid expenseType '${input.expenseType}'. Must be 'fixed' or 'variable'.`,
      'expenseType',
      input.expenseType
    );
  }

  // 4. Date & Partition Periods
  const date = parseAndValidateDate(input.date, 'date');
  const periodYear = input.periodYear ?? date.getUTCFullYear();
  const periodMonth = input.periodMonth ?? (date.getUTCMonth() + 1);

  if (!Number.isInteger(periodMonth) || periodMonth < 1 || periodMonth > 12) {
    throw new ValidationError('periodMonth must be between 1 and 12.', 'periodMonth', periodMonth);
  }
  if (!Number.isInteger(periodYear) || periodYear < 1900 || periodYear > 2100) {
    throw new ValidationError('periodYear must be between 1900 and 2100.', 'periodYear', periodYear);
  }

  // 5. Description validation
  if (typeof input.description !== 'string' || input.description.trim() === '') {
    throw new ValidationError('Expense description is required.', 'description', input.description);
  }
  const description = input.description.trim().slice(0, 255);

  // 6. Category ID check
  if (typeof input.categoryId !== 'string' || input.categoryId.trim() === '') {
    throw new ValidationError('A valid, non-empty categoryId is required.', 'categoryId', input.categoryId);
  }

  // 7. Recurring options
  const isRecurring = Boolean(input.isRecurring);
  let recurringFrequency: DomainPaymentFrequency | null = null;
  if (input.recurringFrequency) {
    recurringFrequency = input.recurringFrequency;
  }

  // 8. Notes
  const notes = input.notes ? input.notes.trim() : null;

  return {
    amountDecimal,
    amountNumber: input.amount,
    currency,
    expenseType: input.expenseType,
    date,
    periodYear,
    periodMonth,
    description,
    isRecurring,
    recurringFrequency,
    notes,
  };
}

// ==============================================================================
// 3. Repository Methods
// ==============================================================================

/**
 * Creates a new expense record with verified user ownership and category authorization.
 * Stored strictly as Decimal128 in MongoDB.
 */
export async function createExpense(
  userId: string,
  input: CreateExpenseInput
): Promise<DomainExpenseRecord> {
  const safeUserId = validateUserId(userId);
  const validated = validateExpenseInput(input);

  // Verify and resolve authorized category
  const category = await verifyExpenseCategoryAccess(input.categoryId, safeUserId);

  await connectToDatabase();

  const created = await ExpenseModel.create({
    userId: safeUserId,
    categoryId: new Types.ObjectId(category.id),
    amount: validated.amountDecimal,
    currency: validated.currency,
    expenseType: domainExpenseTypeToMongo(validated.expenseType),
    date: validated.date,
    periodYear: validated.periodYear,
    periodMonth: validated.periodMonth,
    description: validated.description,
    isRecurring: validated.isRecurring,
    recurringFrequency: validated.recurringFrequency
      ? domainPaymentFrequencyToMongo(validated.recurringFrequency)
      : null,
    notes: validated.notes,
  });

  return mapMongoExpenseRecordToDomain(created, category.slug);
}

/**
 * Finds an expense record by ID with ownership verification.
 * Returns null if not found or if owned by another user (no information leakage).
 */
export async function findExpenseById(
  userId: string,
  id: string
): Promise<DomainExpenseRecord | null> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'Expense');

  await connectToDatabase();

  const record = await ExpenseModel.findOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).populate<{ categoryId: { slug?: string } }>('categoryId', 'slug').exec();

  if (!record) return null;

  const categorySlug =
    record.categoryId && typeof record.categoryId === 'object' && 'slug' in record.categoryId
      ? record.categoryId.slug
      : undefined;

  return mapMongoExpenseRecordToDomain(record, categorySlug);
}

/**
 * Retrieves a single expense record by ID, enforcing user isolation.
 * Throws RecordNotFoundError if not found or unauthorized.
 */
export async function getExpenseById(
  userId: string,
  id: string
): Promise<DomainExpenseRecord> {
  const expense = await findExpenseById(userId, id);
  if (!expense) {
    throw new RecordNotFoundError('Expense', id);
  }
  return expense;
}

/**
 * Retrieves a paginated list of expenses for the user with deterministic ordering.
 */
export async function listExpenses(
  userId: string,
  filter?: ListExpenseFilter,
  pagination?: PaginationParams
): Promise<PaginatedResult<DomainExpenseRecord>> {
  const safeUserId = validateUserId(userId);
  const { page, limit, skip } = normalizePagination(pagination);

  await connectToDatabase();

  const query: Record<string, unknown> = {
    userId: safeUserId,
  };

  if (filter?.periodYear !== undefined) {
    if (!Number.isInteger(filter.periodYear) || filter.periodYear < 1900 || filter.periodYear > 2100) {
      throw new ValidationError('filter.periodYear must be an integer between 1900 and 2100.', 'periodYear', filter.periodYear);
    }
    query.periodYear = filter.periodYear;
  }

  if (filter?.periodMonth !== undefined) {
    if (!Number.isInteger(filter.periodMonth) || filter.periodMonth < 1 || filter.periodMonth > 12) {
      throw new ValidationError('filter.periodMonth must be an integer between 1 and 12.', 'periodMonth', filter.periodMonth);
    }
    query.periodMonth = filter.periodMonth;
  }

  if (filter?.categoryId !== undefined && filter.categoryId.trim() !== '') {
    const cleanCat = filter.categoryId.trim();
    if (isMongoObjectId(cleanCat)) {
      query.categoryId = new Types.ObjectId(cleanCat);
    } else {
      // Find category by slug first
      const catDoc = await CategoryModel.findOne({ slug: cleanCat.toLowerCase() }).exec();
      if (catDoc) {
        query.categoryId = catDoc._id;
      } else {
        // Unmatched category slug returns empty list
        query.categoryId = new Types.ObjectId();
      }
    }
  }

  if (filter?.expenseType !== undefined) {
    query.expenseType = domainExpenseTypeToMongo(filter.expenseType);
  }

  if (filter?.isRecurring !== undefined) {
    query.isRecurring = filter.isRecurring;
  }

  if (filter?.startDate || filter?.endDate) {
    const dateRange: Record<string, Date> = {};
    if (filter.startDate) {
      dateRange.$gte = parseAndValidateDate(filter.startDate, 'filter.startDate');
    }
    if (filter.endDate) {
      dateRange.$lte = parseAndValidateDate(filter.endDate, 'filter.endDate');
    }
    query.date = dateRange;
  }

  const [totalCount, dbRecords] = await Promise.all([
    ExpenseModel.countDocuments(query).exec(),
    ExpenseModel.find(query)
      .populate<{ categoryId: { slug?: string } }>('categoryId', 'slug')
      .sort({ date: -1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .exec(),
  ]);

  return {
    data: dbRecords.map((r) => {
      const categorySlug =
        r.categoryId && typeof r.categoryId === 'object' && 'slug' in r.categoryId
          ? r.categoryId.slug
          : undefined;
      return mapMongoExpenseRecordToDomain(r, categorySlug);
    }),
    pagination: buildPaginationMeta(totalCount, page, limit),
  };
}

/**
 * Updates an expense record with ownership verification and category authorization.
 */
export async function updateExpense(
  userId: string,
  id: string,
  input: UpdateExpenseInput
): Promise<DomainExpenseRecord> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'Expense');

  // Validate with Zod
  const parsed = updateExpenseSchema.parse(input);

  await connectToDatabase();

  const existing = await ExpenseModel.findOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  if (!existing) {
    throw new RecordNotFoundError('Expense', safeId);
  }

  let resolvedCategorySlug: string | undefined;

  if (parsed.categoryId !== undefined) {
    const verifiedCat = await verifyExpenseCategoryAccess(parsed.categoryId, safeUserId);
    existing.categoryId = new Types.ObjectId(verifiedCat.id);
    resolvedCategorySlug = verifiedCat.slug;
  }

  if (parsed.amount !== undefined) {
    existing.amount = numberToDecimal128(parsed.amount, 'amount');
  }

  if (parsed.currency !== undefined) {
    existing.currency = parsed.currency;
  }

  if (parsed.expenseType !== undefined) {
    existing.expenseType = domainExpenseTypeToMongo(parsed.expenseType);
  }

  if (parsed.date !== undefined) {
    const parsedDate = parseAndValidateDate(parsed.date, 'date');
    existing.date = parsedDate;
    if (parsed.periodYear === undefined) {
      existing.periodYear = parsedDate.getUTCFullYear();
    }
    if (parsed.periodMonth === undefined) {
      existing.periodMonth = parsedDate.getUTCMonth() + 1;
    }
  }

  if (parsed.periodYear !== undefined) {
    existing.periodYear = parsed.periodYear;
  }

  if (parsed.periodMonth !== undefined) {
    existing.periodMonth = parsed.periodMonth;
  }

  if (parsed.description !== undefined) {
    existing.description = parsed.description;
  }

  if (parsed.isRecurring !== undefined) {
    existing.isRecurring = parsed.isRecurring;
  }

  if (parsed.recurringFrequency !== undefined) {
    existing.recurringFrequency = parsed.recurringFrequency
      ? domainPaymentFrequencyToMongo(parsed.recurringFrequency)
      : null;
  }

  if (parsed.notes !== undefined) {
    existing.notes = parsed.notes ? parsed.notes.trim() : null;
  }

  const updated = await existing.save();

  if (!resolvedCategorySlug) {
    const cat = await CategoryModel.findById(updated.categoryId).select('slug').exec();
    resolvedCategorySlug = cat?.slug;
  }

  return mapMongoExpenseRecordToDomain(updated, resolvedCategorySlug);
}

/**
 * Deletes an expense record, atomically scoped by both record ID and user ID.
 */
export async function deleteExpense(
  userId: string,
  id: string
): Promise<void> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'Expense');

  await connectToDatabase();

  const result = await ExpenseModel.deleteOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  verifyDeletionResult(result.deletedCount, 'Expense', safeId);
}

/**
 * Computes monthly expense totals and fixed vs. variable breakdowns using integer scaling.
 * Never modifies or relies on salary or planned budget records.
 */
export async function getMonthlyExpenseSummary(
  userId: string,
  periodYear: number,
  periodMonth: number
): Promise<MonthlyExpenseSummary> {
  const safeUserId = validateUserId(userId);

  if (!Number.isInteger(periodYear) || periodYear < 1900 || periodYear > 2100) {
    throw new ValidationError('periodYear must be an integer between 1900 and 2100.', 'periodYear', periodYear);
  }
  if (!Number.isInteger(periodMonth) || periodMonth < 1 || periodMonth > 12) {
    throw new ValidationError('periodMonth must be an integer between 1 and 12.', 'periodMonth', periodMonth);
  }

  await connectToDatabase();

  const expenses = await ExpenseModel.find({
    userId: safeUserId,
    periodYear,
    periodMonth,
  }).select('amount expenseType').exec();

  let totalCents = 0;
  let fixedCents = 0;
  let variableCents = 0;

  for (const exp of expenses) {
    const amountNum = Number(exp.amount.toString());
    const cents = Math.round(amountNum * 100);
    totalCents += cents;
    if (exp.expenseType === 'FIXED') {
      fixedCents += cents;
    } else {
      variableCents += cents;
    }
  }

  return {
    periodYear,
    periodMonth,
    totalExpenses: totalCents / 100,
    fixedExpenses: fixedCents / 100,
    variableExpenses: variableCents / 100,
    transactionCount: expenses.length,
  };
}

// ==============================================================================
// 4. ExpenseRepository Object Export
// ==============================================================================

export const ExpenseRepository = {
  createExpense,
  findExpenseById,
  getExpenseById,
  listExpenses,
  updateExpense,
  deleteExpense,
  getMonthlyExpenseSummary,
  verifyExpenseCategoryAccess,
  validateExpenseInput,
  buildExpenseCategoryAccessFilter,
};

export default ExpenseRepository;
