import { Types } from 'mongoose';
import { SavingsRecordModel } from '../models/savings-record';
import { CategoryModel } from '../models/category';
import { connectToDatabase } from '../mongoose';
import { numberToDecimal128 } from '../decimal';
import {
  mapMongoSavingsRecordToDomain,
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
  SavingsRecord as DomainSavingsRecord,
  SavingsCategory as DomainSavingsCategory,
} from '@/types/financial';
import {
  createSavingsRecordSchema,
  updateSavingsRecordSchema,
} from '../../validations/savings';

// ==============================================================================
// 1. Input Contracts & Filter Interfaces
// ==============================================================================

export interface CreateSavingsRecordInput {
  categoryId: string;
  amount: number;
  currency?: string;
  date: Date | string;
  periodYear?: number;
  periodMonth?: number;
  goalId?: string | null;
  notes?: string | null;
  category?: DomainSavingsCategory;
}

export interface UpdateSavingsRecordInput {
  categoryId?: string;
  amount?: number;
  currency?: string;
  date?: Date | string;
  periodYear?: number;
  periodMonth?: number;
  goalId?: string | null;
  notes?: string | null;
  category?: DomainSavingsCategory;
}

export interface ListSavingsRecordFilter {
  categoryId?: string;
  periodYear?: number;
  periodMonth?: number;
  goalId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
}

export interface MonthlySavingsSummary {
  periodYear: number;
  periodMonth: number;
  totalSavings: number;
  transactionCount: number;
}

// Legacy Goal interfaces kept for validation backwards compatibility
export interface CreateSavingsGoalInput {
  name: string;
  category?: DomainSavingsCategory;
  targetAmount?: number | null;
  targetDate?: Date | string | null;
  isEmergencyFund?: boolean;
  notes?: string | null;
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
 * Validates and authorizes savings category access from the unified Category collection.
 *
 * Rules:
 * - Every savings record must have a valid categoryId.
 * - Category must exist.
 * - Category must belong to caller (userId === safeUserId) OR be an approved global system category (isSystem === true).
 * - Category must strictly have type === 'SAVINGS'.
 */
export async function verifySavingsCategoryAccess(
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

  // Tenant authorization: system category or owned by this tenant
  if (!categoryDoc.isSystem && categoryDoc.userId && categoryDoc.userId !== userId) {
    throw new CategoryAccessDeniedError(cleanId);
  }

  // Enforce category type === 'SAVINGS'
  if (categoryDoc.type !== 'SAVINGS') {
    throw new ValidationError(
      `Category '${categoryDoc.name}' has type '${categoryDoc.type}', but savings records require 'SAVINGS' categories.`,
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
 * Validates and sanitizes input for creating a SavingsRecord.
 * Maintains compatibility with calculation regression test suites.
 */
export function validateSavingsRecordInput(input: Partial<CreateSavingsRecordInput> & { amount: number; date: Date | string }): {
  amountDecimal: Types.Decimal128;
  amountNumber: number;
  currency: string;
  date: Date;
  periodYear: number;
  periodMonth: number;
  notes: string | null;
} {
  // 1. Amount validation
  if (typeof input.amount !== 'number' || !Number.isFinite(input.amount)) {
    throw new ValidationError('Savings amount must be a finite numeric value.', 'amount', input.amount);
  }
  if (input.amount <= 0) {
    throw new ValidationError('Savings amount must be greater than zero.', 'amount', input.amount);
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

  // 3. Date & Partition periods
  const date = parseAndValidateDate(input.date, 'date');
  const periodYear = input.periodYear ?? date.getUTCFullYear();
  const periodMonth = input.periodMonth ?? (date.getUTCMonth() + 1);

  if (!Number.isInteger(periodMonth) || periodMonth < 1 || periodMonth > 12) {
    throw new ValidationError('periodMonth must be between 1 and 12.', 'periodMonth', periodMonth);
  }
  if (!Number.isInteger(periodYear) || periodYear < 1900 || periodYear > 2100) {
    throw new ValidationError('periodYear must be between 1900 and 2100.', 'periodYear', periodYear);
  }

  // 4. Notes
  const notes = input.notes ? input.notes.trim() : null;

  return {
    amountDecimal,
    amountNumber: input.amount,
    currency,
    date,
    periodYear,
    periodMonth,
    notes,
  };
}

/**
 * Validates and sanitizes input for creating a SavingsGoal.
 * Preserves exact compatibility with calculation test suites (tests 12a-12e).
 */
export function validateSavingsGoalInput(input: CreateSavingsGoalInput): {
  name: string;
  category: DomainSavingsCategory;
  targetAmountDecimal: Types.Decimal128 | null;
  targetDate: Date | null;
  isEmergencyFund: boolean;
  notes: string | null;
} {
  if (typeof input.name !== 'string' || input.name.trim() === '') {
    throw new ValidationError('Savings goal name is required.', 'name', input.name);
  }
  const name = input.name.trim().slice(0, 120);
  const category = input.category ?? 'general_savings';

  let targetAmountDecimal: Types.Decimal128 | null = null;
  if (input.targetAmount !== undefined && input.targetAmount !== null) {
    if (typeof input.targetAmount !== 'number' || !Number.isFinite(input.targetAmount)) {
      throw new ValidationError('targetAmount must be a finite number.', 'targetAmount', input.targetAmount);
    }
    if (input.targetAmount <= 0) {
      throw new ValidationError('targetAmount must be greater than zero.', 'targetAmount', input.targetAmount);
    }
    targetAmountDecimal = Types.Decimal128.fromString(input.targetAmount.toString());
  }

  let targetDate: Date | null = null;
  if (input.targetDate !== undefined && input.targetDate !== null) {
    targetDate = parseAndValidateDate(input.targetDate, 'targetDate');
  }

  const isEmergencyFund = Boolean(input.isEmergencyFund);
  const notes = input.notes ? input.notes.trim() : null;

  return {
    name,
    category,
    targetAmountDecimal,
    targetDate,
    isEmergencyFund,
    notes,
  };
}

// ==============================================================================
// 3. Repository Methods
// ==============================================================================

/**
 * Creates a new savings record in MongoDB.
 * Enforces mandatory categoryId validation against the unified Category collection (type === 'SAVINGS').
 */
export async function createSavingsRecord(
  userId: string,
  input: CreateSavingsRecordInput
): Promise<DomainSavingsRecord> {
  const safeUserId = validateUserId(userId);

  // Validate mandatory categoryId
  if (!input.categoryId || typeof input.categoryId !== 'string' || input.categoryId.trim() === '') {
    throw new ValidationError('A valid categoryId is required for every savings record.', 'categoryId', input.categoryId);
  }

  const validated = validateSavingsRecordInput(input);
  const category = await verifySavingsCategoryAccess(input.categoryId, safeUserId);

  await connectToDatabase();

  const created = await SavingsRecordModel.create({
    userId: safeUserId,
    categoryId: new Types.ObjectId(category.id),
    amount: validated.amountDecimal,
    currency: validated.currency,
    date: validated.date,
    periodYear: validated.periodYear,
    periodMonth: validated.periodMonth,
    category: category.slug,
    goalId: input.goalId ?? null,
    notes: validated.notes,
  });

  return mapMongoSavingsRecordToDomain(created, category.slug);
}

/**
 * Finds a savings record by ID with ownership verification.
 * Returns null if not found or unauthorized (no information leakage).
 */
export async function findSavingsRecordById(
  userId: string,
  id: string
): Promise<DomainSavingsRecord | null> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'SavingsRecord');

  await connectToDatabase();

  const record = await SavingsRecordModel.findOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).populate<{ categoryId: { slug?: string } }>('categoryId', 'slug').exec();

  if (!record) return null;

  const categorySlug =
    record.categoryId && typeof record.categoryId === 'object' && 'slug' in record.categoryId
      ? record.categoryId.slug
      : undefined;

  return mapMongoSavingsRecordToDomain(record, categorySlug);
}

/**
 * Retrieves a single savings record by ID, enforcing user isolation.
 * Throws RecordNotFoundError if not found or unauthorized.
 */
export async function getSavingsRecordById(
  userId: string,
  id: string
): Promise<DomainSavingsRecord> {
  const record = await findSavingsRecordById(userId, id);
  if (!record) {
    throw new RecordNotFoundError('SavingsRecord', id);
  }
  return record;
}

/**
 * Updates an existing savings record. Validates category references on update.
 */
export async function updateSavingsRecord(
  userId: string,
  id: string,
  input: UpdateSavingsRecordInput
): Promise<DomainSavingsRecord> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'SavingsRecord');

  // Validate with Zod
  const parsed = updateSavingsRecordSchema.parse(input);

  await connectToDatabase();

  const existing = await SavingsRecordModel.findOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  if (!existing) {
    throw new RecordNotFoundError('SavingsRecord', safeId);
  }

  let resolvedCategorySlug: string | undefined;

  if (parsed.categoryId !== undefined) {
    const verifiedCat = await verifySavingsCategoryAccess(parsed.categoryId, safeUserId);
    existing.categoryId = new Types.ObjectId(verifiedCat.id);
    existing.category = verifiedCat.slug;
    resolvedCategorySlug = verifiedCat.slug;
  }

  if (parsed.amount !== undefined) {
    existing.amount = numberToDecimal128(parsed.amount, 'amount');
  }

  if (parsed.currency !== undefined) {
    existing.currency = parsed.currency;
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

  if (input.goalId !== undefined) {
    existing.goalId = input.goalId;
  }

  if (parsed.notes !== undefined) {
    existing.notes = parsed.notes ? parsed.notes.trim() : null;
  }

  const updated = await existing.save();

  if (!resolvedCategorySlug && updated.categoryId) {
    const cat = await CategoryModel.findById(updated.categoryId).select('slug').exec();
    resolvedCategorySlug = cat?.slug;
  }

  return mapMongoSavingsRecordToDomain(updated, resolvedCategorySlug);
}

/**
 * Deletes a savings record, atomically scoped by record ID and user ID.
 */
export async function deleteSavingsRecord(
  userId: string,
  id: string
): Promise<void> {
  const safeUserId = validateUserId(userId);
  const safeId = validateRecordId(id, 'SavingsRecord');

  await connectToDatabase();

  const result = await SavingsRecordModel.deleteOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  verifyDeletionResult(result.deletedCount, 'SavingsRecord', safeId);
}

/**
 * Lists savings records for the tenant with multi-criteria filtering and pagination.
 */
export async function listSavingsRecords(
  userId: string,
  filter?: ListSavingsRecordFilter,
  pagination?: PaginationParams
): Promise<PaginatedResult<DomainSavingsRecord>> {
  const safeUserId = validateUserId(userId);
  const { page, limit, skip } = normalizePagination(pagination);

  await connectToDatabase();

  const query: Record<string, unknown> = {
    userId: safeUserId,
  };

  if (filter?.periodYear !== undefined) {
    if (!Number.isInteger(filter.periodYear) || filter.periodYear < 1900 || filter.periodYear > 2100) {
      throw new ValidationError('filter.periodYear must be between 1900 and 2100.', 'periodYear', filter.periodYear);
    }
    query.periodYear = filter.periodYear;
  }

  if (filter?.periodMonth !== undefined) {
    if (!Number.isInteger(filter.periodMonth) || filter.periodMonth < 1 || filter.periodMonth > 12) {
      throw new ValidationError('filter.periodMonth must be between 1 and 12.', 'periodMonth', filter.periodMonth);
    }
    query.periodMonth = filter.periodMonth;
  }

  if (filter?.categoryId !== undefined && filter.categoryId.trim() !== '') {
    const cleanCat = filter.categoryId.trim();
    if (isMongoObjectId(cleanCat)) {
      query.categoryId = new Types.ObjectId(cleanCat);
    } else {
      const catDoc = await CategoryModel.findOne({ slug: cleanCat.toLowerCase() }).exec();
      if (catDoc) {
        query.categoryId = catDoc._id;
      } else {
        query.categoryId = new Types.ObjectId();
      }
    }
  }

  if (filter?.goalId !== undefined) {
    query.goalId = filter.goalId;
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
    SavingsRecordModel.countDocuments(query).exec(),
    SavingsRecordModel.find(query)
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
      return mapMongoSavingsRecordToDomain(r, categorySlug);
    }),
    pagination: buildPaginationMeta(totalCount, page, limit),
  };
}

/**
 * Computes monthly savings summary using integer minor units (cents) scaling.
 */
export async function getMonthlySavingsSummary(
  userId: string,
  periodYear: number,
  periodMonth: number
): Promise<MonthlySavingsSummary> {
  const safeUserId = validateUserId(userId);

  if (!Number.isInteger(periodYear) || periodYear < 1900 || periodYear > 2100) {
    throw new ValidationError('periodYear must be between 1900 and 2100.', 'periodYear', periodYear);
  }
  if (!Number.isInteger(periodMonth) || periodMonth < 1 || periodMonth > 12) {
    throw new ValidationError('periodMonth must be between 1 and 12.', 'periodMonth', periodMonth);
  }

  await connectToDatabase();

  const records = await SavingsRecordModel.find({
    userId: safeUserId,
    periodYear,
    periodMonth,
  }).select('amount').exec();

  let totalCents = 0;
  for (const rec of records) {
    const amountNum = Number(rec.amount.toString());
    totalCents += Math.round(amountNum * 100);
  }

  return {
    periodYear,
    periodMonth,
    totalSavings: totalCents / 100,
    transactionCount: records.length,
  };
}

// ==============================================================================
// 4. SavingsRepository Object Export
// ==============================================================================

export const SavingsRepository = {
  createSavingsRecord,
  findSavingsRecordById,
  getSavingsRecordById,
  updateSavingsRecord,
  deleteSavingsRecord,
  listSavingsRecords,
  getMonthlySavingsSummary,
  verifySavingsCategoryAccess,
  validateSavingsRecordInput,
  validateSavingsGoalInput,
};

export default SavingsRepository;
