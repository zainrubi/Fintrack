import { Types } from 'mongoose';
import { BudgetModel } from '../models/budget';
import { CategoryModel } from '../models/category';
import { connectToDatabase } from '../mongoose';
import { numberToDecimal128 } from '../decimal';
import {
  mapMongoBudgetToDomain,
  type DomainBudget,
  type DomainBudgetEnvelope,
} from '../mongo-mappers';
import {
  CategoryAccessDeniedError,
  CategoryNotFoundError,
  DuplicateBudgetError,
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
import { validateObjectId, validateUserId } from './salary';
import {
  budgetEnvelopeSchema,
  saveBudgetSchema,
  type BudgetEnvelopeInput,
  type SaveBudgetInput,
} from '../../validations/budget';

// ==============================================================================
// 1. Types & Interfaces
// ==============================================================================

export interface ListBudgetFilter {
  periodYear?: number;
  periodMonth?: number;
}

// Re-export domain types for repository callers
export type { DomainBudget, DomainBudgetEnvelope, BudgetEnvelopeInput, SaveBudgetInput };

// ==============================================================================
// 2. Validation & Category Integrity Helpers
// ==============================================================================

/**
 * Validates that all referenced categories in a budget:
 * 1. Have valid 24-char ObjectId format.
 * 2. Exist in the Category collection.
 * 3. Either belong to the authenticated user OR are approved system categories (tenant isolation).
 * 4. Have category type === 'EXPENSE' (Zero-Based Budget envelope requirement).
 */
export async function validateBudgetCategories(
  userId: string,
  categoryIds: string[]
): Promise<void> {
  if (categoryIds.length === 0) return;

  const validObjectIds: Types.ObjectId[] = [];
  for (const catId of categoryIds) {
    const validated = validateObjectId(catId, 'Category');
    validObjectIds.push(new Types.ObjectId(validated));
  }

  await connectToDatabase();

  const foundCategories = await CategoryModel.find({
    _id: { $in: validObjectIds },
  }).exec();

  const categoryMap = new Map<string, (typeof foundCategories)[0]>();
  for (const cat of foundCategories) {
    categoryMap.set(cat._id.toString(), cat);
  }

  for (const catId of categoryIds) {
    const normalizedId = catId.trim();
    const catDoc = categoryMap.get(normalizedId);

    if (!catDoc) {
      throw new CategoryNotFoundError(normalizedId);
    }

    // Tenant check: must be either system category or owned by this user
    if (!catDoc.isSystem && catDoc.userId && catDoc.userId !== userId) {
      throw new CategoryAccessDeniedError(normalizedId);
    }

    // Category type constraint: Budget envelopes must target 'EXPENSE' categories
    if (catDoc.type !== 'EXPENSE') {
      throw new ValidationError(
        `Category '${catDoc.name}' has type '${catDoc.type}', but budget envelopes require 'EXPENSE' categories.`,
        'envelopes',
        catDoc.type
      );
    }
  }
}

/**
 * Helper to compute totalAllocated from envelopes and format Mongoose subdocuments.
 * Uses integer math (cents) to guarantee exact summation without IEEE 754 floating-point drift.
 */
export function processEnvelopes(envelopes: BudgetEnvelopeInput[]): {
  totalAllocated: number;
  mongoEnvelopes: Array<{ categoryId: Types.ObjectId; plannedAmount: Types.Decimal128 }>;
} {
  let totalCents = 0;
  const mongoEnvelopes: Array<{ categoryId: Types.ObjectId; plannedAmount: Types.Decimal128 }> = [];

  for (const env of envelopes) {
    const validatedEnv = budgetEnvelopeSchema.parse(env);
    const cents = Math.round(validatedEnv.plannedAmount * 100);
    totalCents += cents;

    mongoEnvelopes.push({
      categoryId: new Types.ObjectId(validatedEnv.categoryId),
      plannedAmount: numberToDecimal128(validatedEnv.plannedAmount, 'envelopes.$.plannedAmount'),
    });
  }

  const totalAllocated = totalCents / 100;
  return { totalAllocated, mongoEnvelopes };
}

// ==============================================================================
// 3. Repository Methods
// ==============================================================================

/**
 * Creates a new monthly Zero-Based Budget document for a user.
 * Strictly enforces one budget document per user per calendar month.
 */
export async function createBudget(
  userId: string,
  input: SaveBudgetInput
): Promise<DomainBudget> {
  const safeUserId = validateUserId(userId);
  const validated = saveBudgetSchema.parse(input);

  const categoryIds = validated.envelopes.map((e) => e.categoryId);
  await validateBudgetCategories(safeUserId, categoryIds);

  const { totalAllocated, mongoEnvelopes } = processEnvelopes(validated.envelopes);

  await connectToDatabase();

  try {
    const created = await BudgetModel.create({
      userId: safeUserId,
      periodYear: validated.periodYear,
      periodMonth: validated.periodMonth,
      totalAllocated: numberToDecimal128(totalAllocated, 'totalAllocated'),
      envelopes: mongoEnvelopes,
    });

    return mapMongoBudgetToDomain(created);
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: number }).code === 11000
    ) {
      throw new DuplicateBudgetError(validated.periodYear, validated.periodMonth);
    }
    throw err;
  }
}

/**
 * Finds a budget document by user ID and Financial Period (year & month).
 * Returns null if no budget exists for that month.
 */
export async function findBudgetByPeriod(
  userId: string,
  periodYear: number,
  periodMonth: number
): Promise<DomainBudget | null> {
  const safeUserId = validateUserId(userId);

  if (!Number.isInteger(periodYear) || periodYear < 1900 || periodYear > 2100) {
    throw new ValidationError('periodYear must be an integer between 1900 and 2100.', 'periodYear', periodYear);
  }
  if (!Number.isInteger(periodMonth) || periodMonth < 1 || periodMonth > 12) {
    throw new ValidationError('periodMonth must be an integer between 1 and 12.', 'periodMonth', periodMonth);
  }

  await connectToDatabase();

  const doc = await BudgetModel.findOne({
    userId: safeUserId,
    periodYear,
    periodMonth,
  }).exec();

  if (!doc) return null;
  return mapMongoBudgetToDomain(doc);
}

/**
 * Finds a budget document by ID with strict tenant ownership verification.
 * Returns null if not found or if owned by another user (no information leakage).
 */
export async function findBudgetById(
  userId: string,
  budgetId: string
): Promise<DomainBudget | null> {
  const safeUserId = validateUserId(userId);
  const safeId = validateObjectId(budgetId, 'Budget');

  await connectToDatabase();

  const doc = await BudgetModel.findOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  if (!doc) return null;
  return mapMongoBudgetToDomain(doc);
}

/**
 * Gets a budget document by ID with strict tenant ownership verification.
 * Throws RecordNotFoundError if not found or if owned by another user.
 */
export async function getBudgetById(
  userId: string,
  budgetId: string
): Promise<DomainBudget> {
  const budget = await findBudgetById(userId, budgetId);
  if (!budget) {
    throw new RecordNotFoundError('Budget', budgetId);
  }
  return budget;
}

/**
 * Updates the complete set of envelopes for an existing budget document.
 * Recalculates totalAllocated atomically.
 */
export async function updateBudgetAllocations(
  userId: string,
  budgetId: string,
  envelopes: BudgetEnvelopeInput[]
): Promise<DomainBudget> {
  const safeUserId = validateUserId(userId);
  const safeId = validateObjectId(budgetId, 'Budget');

  // Validate array and uniqueness of category IDs
  const dummyPlan: SaveBudgetInput = {
    periodYear: 2026,
    periodMonth: 1,
    envelopes,
  };
  const validated = saveBudgetSchema.parse(dummyPlan);

  const categoryIds = validated.envelopes.map((e) => e.categoryId);
  await validateBudgetCategories(safeUserId, categoryIds);

  const { totalAllocated, mongoEnvelopes } = processEnvelopes(validated.envelopes);

  await connectToDatabase();

  const updated = await BudgetModel.findOneAndUpdate(
    {
      _id: new Types.ObjectId(safeId),
      userId: safeUserId,
    },
    {
      $set: {
        envelopes: mongoEnvelopes,
        totalAllocated: numberToDecimal128(totalAllocated, 'totalAllocated'),
      },
    },
    { new: true, runValidators: true }
  ).exec();

  if (!updated) {
    throw new RecordNotFoundError('Budget', budgetId);
  }

  return mapMongoBudgetToDomain(updated);
}

/**
 * Updates or adds an individual category envelope within an existing budget.
 * Recalculates totalAllocated atomically.
 */
export async function updateCategoryEnvelope(
  userId: string,
  budgetId: string,
  categoryId: string,
  plannedAmount: number
): Promise<DomainBudget> {
  const safeUserId = validateUserId(userId);
  const safeBudgetId = validateObjectId(budgetId, 'Budget');
  const validatedEnv = budgetEnvelopeSchema.parse({ categoryId, plannedAmount });

  await validateBudgetCategories(safeUserId, [validatedEnv.categoryId]);

  await connectToDatabase();

  const budget = await BudgetModel.findOne({
    _id: new Types.ObjectId(safeBudgetId),
    userId: safeUserId,
  }).exec();

  if (!budget) {
    throw new RecordNotFoundError('Budget', budgetId);
  }

  const catObjectId = new Types.ObjectId(validatedEnv.categoryId);
  const existingEnvelopes = (budget.envelopes || []) as Array<{
    categoryId: Types.ObjectId;
    plannedAmount: Types.Decimal128;
  }>;

  const existingIndex = existingEnvelopes.findIndex(
    (e) => e.categoryId.toString() === catObjectId.toString()
  );

  const newEnvelopeDecimal = numberToDecimal128(validatedEnv.plannedAmount, 'plannedAmount');

  if (existingIndex >= 0) {
    existingEnvelopes[existingIndex].plannedAmount = newEnvelopeDecimal;
  } else {
    existingEnvelopes.push({
      categoryId: catObjectId,
      plannedAmount: newEnvelopeDecimal,
    });
  }

  // Recalculate totalAllocated
  let totalCents = 0;
  for (const env of existingEnvelopes) {
    const amountNum = Number(env.plannedAmount.toString());
    totalCents += Math.round(amountNum * 100);
  }
  const newTotal = totalCents / 100;

  budget.envelopes = existingEnvelopes;
  budget.totalAllocated = numberToDecimal128(newTotal, 'totalAllocated');

  const saved = await budget.save();
  return mapMongoBudgetToDomain(saved);
}

/**
 * Upserts a monthly budget: creates if non-existent, updates allocations if already present.
 */
export async function upsertBudget(
  userId: string,
  input: SaveBudgetInput
): Promise<DomainBudget> {
  const safeUserId = validateUserId(userId);
  const validated = saveBudgetSchema.parse(input);

  const categoryIds = validated.envelopes.map((e) => e.categoryId);
  await validateBudgetCategories(safeUserId, categoryIds);

  const { totalAllocated, mongoEnvelopes } = processEnvelopes(validated.envelopes);

  await connectToDatabase();

  const doc = await BudgetModel.findOneAndUpdate(
    {
      userId: safeUserId,
      periodYear: validated.periodYear,
      periodMonth: validated.periodMonth,
    },
    {
      $set: {
        envelopes: mongoEnvelopes,
        totalAllocated: numberToDecimal128(totalAllocated, 'totalAllocated'),
      },
      $setOnInsert: {
        userId: safeUserId,
        periodYear: validated.periodYear,
        periodMonth: validated.periodMonth,
      },
    },
    { new: true, upsert: true, runValidators: true }
  ).exec();

  return mapMongoBudgetToDomain(doc);
}

/**
 * Deletes a monthly budget document.
 * Strictly verifies ownership; fails with RecordNotFoundError if owned by another tenant or missing.
 */
export async function deleteBudget(userId: string, budgetId: string): Promise<void> {
  const safeUserId = validateUserId(userId);
  const safeId = validateObjectId(budgetId, 'Budget');

  await connectToDatabase();

  const result = await BudgetModel.deleteOne({
    _id: new Types.ObjectId(safeId),
    userId: safeUserId,
  }).exec();

  verifyDeletionResult(result.deletedCount, 'Budget', safeId);
}

/**
 * Lists a user's budgets with period filtering and pagination, sorted newest first.
 */
export async function listBudgets(
  userId: string,
  filter?: ListBudgetFilter,
  pagination?: PaginationParams
): Promise<PaginatedResult<DomainBudget>> {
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

  const [totalCount, docs] = await Promise.all([
    BudgetModel.countDocuments(query).exec(),
    BudgetModel.find(query)
      .sort({ periodYear: -1, periodMonth: -1 })
      .skip(skip)
      .limit(limit)
      .exec(),
  ]);

  return {
    data: docs.map(mapMongoBudgetToDomain),
    pagination: buildPaginationMeta(totalCount, page, limit),
  };
}

// ==============================================================================
// 4. BudgetRepository Class Export
// ==============================================================================

export const BudgetRepository = {
  createBudget,
  findBudgetByPeriod,
  findBudgetById,
  getBudgetById,
  updateBudgetAllocations,
  updateCategoryEnvelope,
  upsertBudget,
  deleteBudget,
  listBudgets,
  validateBudgetCategories,
  processEnvelopes,
};

export default BudgetRepository;
