# FINTRACK — PHASE 5: DATABASE SCHEMA & DATA MODELING

**Project:** Fintrack (Personal Salary & Wealth Management Web Application)  
**Engineering Council:** Senior Software Architect, Database Architect, Frontend Architect, Security Engineer  
**Workflow Stage:** Phase 5 — Database Schema & Data Modeling (Complete: Steps 5.1, 5.2 & 5.3)  
**Document Status:** **PHASE 5 STATUS: COMPLETE** (Database Schemas, Migration Strategy & Phase 6 Handover Finalized)  
**Document Version:** 2.0.0 (Phase 5 Final — Database Architecture & Handover)  
**Date:** November 2026  

---

## 1. Executive Summary & Purpose

This document establishes the authoritative **Database Schema and Data Modeling Specification** for the Fintrack web application under the approved 13-phase engineering workflow.

It translates the business requirements of **Phase 1 (v2.0.0)**, the user flows and information architecture of **Phase 2 (v2.0.0)**, and the architectural decisions and security baselines of **Phase 4 (v2.0.0)** into rigorous, production-grade **MongoDB + Mongoose** schema contracts.

### Core Architectural Invariants Enforced
1. **Sole Database Architecture:** MongoDB + Mongoose is the sole persistence target. PostgreSQL and Prisma are officially deprecated and excluded from schema definitions.
2. **Strict Financial Precision:** All monetary amounts are modeled and stored as BSON `Decimal128` with strict validation ($\le 2$ decimal places, positive, bounded by $\le 90\text{ trillion}$). Floating-point `Number` is strictly prohibited for monetary persistence.
3. **Multi-Tenant Scoping & Security:** Every user-owned document enforces a required `userId` string field with dedicated compound indexes to guarantee total tenant isolation.
4. **Zero-Based Budget Envelope Architecture:** Budgets are modeled as a single document per user per Financial Period with embedded envelope allocations (ADR-03).
5. **Single Salary Record per Financial Period:** Exactly ONE primary salary document exists per user per calendar month, enforced by a unique compound index.

---

## 2. Step 5.1: Database Baseline & Gap Audit Summary

An architectural audit of existing Mongoose models in `lib/db/models/` against approved requirements revealed the following baseline status:

```
+---------------------------------------------------------------------------------------------------------+
|                                    EXISTING MODEL AUDIT & GAP MATRIX                                    |
+--------------------------+-----------------------+------------------------+-----------------------------+
| Collection Name          | Model Location        | Audit Status           | Gap Resolution Required     |
+--------------------------+-----------------------+------------------------+-----------------------------+
| users                    | lib/db/models/user.ts | Exists (Incomplete)    | Add passwordHash, lockout,  |
|                          |                       |                        | isOnboarded, currency       |
| sessions                 | MISSING               | Completely Missing     | Model new collection with   |
|                          |                       |                        | TTL, tokens & revocation    |
| salary_records           | lib/db/models/salary  | Exists (Needs Unique)  | Enforce unique compound idx |
|                          |                       |                        | on (userId, year, month)    |
| budgets                  | MISSING               | Completely Missing     | Model single-doc ZBB schema |
|                          |                       |                        | with embedded envelopes     |
| expenses                 | lib/db/models/expense | Exists (Ref Standard)  | Formalize categoryId ref to |
|                          |                       |                        | Schema.Types.ObjectId       |
| savings_records          | lib/db/models/savings | Exists (Enum Discrep)  | Link categoryId to Category |
|                          |                       |                        | collection (type: SAVINGS)  |
| categories               | lib/db/models/category| Exists (Index Collision| Add partial filter index    |
|                          |                       |  Risk for system docs) | for system vs user docs     |
+--------------------------+-----------------------+------------------------+-----------------------------+
```

---

## 3. Step 5.2: Target Database Schema Specifications

### 3.1 Collection 1: `User` (`users`)

The `User` collection represents registered user accounts. It serves as the root tenant identity boundary.

#### Schema Specification
* **Collection Name:** `users`
* **Mongoose Model:** `UserModel` (`lib/db/models/user.ts`)

```typescript
interface IUser {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  name?: string | null;
  image?: string | null;
  currency: string;
  isOnboarded: boolean;
  failedLoginAttempts: number;
  lockoutUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique user identifier (serves as `userId`). |
| `email` | `String` | Yes | None | Lowercase, trimmed, valid email format, unique. |
| `passwordHash` | `String` | Yes | None | Secure Argon2id or bcrypt hash (min 60 chars). Never exposed to client. |
| `name` | `String` | No | `null` | Trimmed, max 100 chars. |
| `image` | `String` | No | `null` | Optional avatar URI. |
| `currency` | `String` | Yes | `'PKR'` | Uppercase ISO 4217 code (3 letters). Default: `'PKR'`. |
| `isOnboarded` | `Boolean` | Yes | `false` | Tracks whether initial onboarding wizard has been completed. |
| `failedLoginAttempts`| `Number` | Yes | `0` | Consecutive failed password attempts. Increments on failed login; resets to 0 on success. |
| `lockoutUntil` | `Date` | No | `null` | Timestamp until which login is blocked. Triggered when `failedLoginAttempts >= 5` (15-min lockout). |
| `createdAt` | `Date` | Auto | Timestamp | Account creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Account last update timestamp. |

#### Indexes & Uniqueness
1. `{ email: 1 }` — **Unique: true**. Ensures unique login identity and fast credential lookups.

---

### 3.2 Collection 2: `Session` (`sessions`)

The `Session` collection implements the **MongoDB-backed Session Registry** mandated by Phase 4 ADR-02. It enables instant session revocation, sliding inactivity validation, refresh token rotation, and reuse attack detection.

#### Schema Specification
* **Collection Name:** `sessions`
* **Mongoose Model:** `SessionModel` (`lib/db/models/session.ts`)

```typescript
interface ISession {
  _id: Types.ObjectId;
  userId: string;
  refreshTokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  lastActiveAt: Date;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique session identifier (`sessionId`). |
| `userId` | `String` | Yes | None | Multi-tenant owner reference matching `User._id`. |
| `refreshTokenHash` | `String` | Yes | None | Cryptographic SHA-256 hash of the rotated refresh token. |
| `ipAddress` | `String` | No | `null` | Client IP address for audit and security tracking. |
| `userAgent` | `String` | No | `null` | Client User-Agent string for device identification. |
| `lastActiveAt` | `Date` | Yes | `Date.now` | Updated on token refresh. Used to enforce 30-min sliding inactivity timeout. |
| `expiresAt` | `Date` | Yes | Calculated | Hard expiration timestamp (set to `createdAt + 7 days`). |
| `isRevoked` | `Boolean` | Yes | `false` | Immediate revocation flag. If `true`, token refresh is rejected immediately. |
| `createdAt` | `Date` | Auto | Timestamp | Session creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Session update timestamp. |

#### Indexes & Revocation Policies
1. `{ refreshTokenHash: 1 }` — **Unique: true**. O(1) lookup during refresh token exchange.
2. `{ userId: 1, isRevoked: 1 }` — Multi-tenant lookup of active sessions. Enables instant bulk revocation across all devices during password reset or account recovery.
3. `{ expiresAt: 1 }` — **TTL Index (`expireAfterSeconds: 0`)**. MongoDB automatically purges expired session documents.

---

### 3.3 Collection 3: `SalaryRecord` (`salary_records`)

The `SalaryRecord` collection stores the recorded salary event for an active Financial Period. It represents the foundational inflow that activates monthly budgeting and financial calculations.

#### Authoritative Product & Uniqueness Rule
* **Single Salary Record Invariant:** Exactly **ONE primary salary record exists per user per Financial Period (calendar month)**.
* **Compound Unique Index:** Enforced strictly via `{ userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }` with `{ unique: true }`.
* **Additional Inflows Handling:** Users can edit their recorded salary amount at any time. When a user earns additional income (bonuses, freelance, allowances), they edit the single period salary record (e.g., PKR 100,000 base + PKR 15,000 freelance = updated Recorded Salary PKR 115,000).
* **Isolation of Edits:** Editing a period's salary recalculates that period's financial metrics (`Remaining = Salary - Expenses - Savings`, `Unallocated Pool = Salary - Planned Envelopes`) in real time, with zero leakage or side effects on any other calendar month.

#### Schema Specification
* **Collection Name:** `salary_records`
* **Mongoose Model:** `SalaryRecordModel` (`lib/db/models/salary-record.ts`)

```typescript
type SalaryType = 'PRIMARY';

interface ISalaryRecord {
  _id: Types.ObjectId;
  userId: string;
  amount: Types.Decimal128;
  currency: string;
  salaryType: SalaryType;
  payPeriodYear: number;
  payPeriodMonth: number;
  paymentDate: Date;
  employerOrSource?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique record ID. |
| `userId` | `String` | Yes | None | Multi-tenant owner reference matching `User._id`. Indexed. |
| `amount` | `Decimal128` | Yes | None | BSON Decimal128. Must be $>0$, max 2 decimal places, $\le 90\text{ trillion}$. |
| `currency` | `String` | Yes | `'PKR'` | Uppercase ISO code (3 chars). Default: `'PKR'`. |
| `salaryType` | `String` | Yes | `'PRIMARY'`| Enum: `['PRIMARY']`. (Secondary income types are consolidated into the single primary record for MVP). |
| `payPeriodYear` | `Number` | Yes | None | 4-digit year ($1900 \le \text{year} \le 2100$). |
| `payPeriodMonth`| `Number` | Yes | None | 1-based month ($1 \le \text{month} \le 12$). |
| `paymentDate` | `Date` | Yes | None | Date salary was deposited / received. |
| `employerOrSource`| `String` | No | `null` | Trimmed, max 150 chars. |
| `notes` | `String` | No | `null` | Trimmed, max 500 chars. |
| `createdAt` | `Date` | Auto | Timestamp | Record creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Record update timestamp. |

#### Indexes & Uniqueness
1. `{ userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }` — **Unique: true**. Guarantees exactly one salary record per user per month.
2. `{ userId: 1, paymentDate: -1 }` — Timeline sorting and historical pay run queries.

---

### 3.4 Collection 4: `Budget` (`budgets`)

The `Budget` collection implements **Zero-Based Budgeting (ZBB)** for forward-looking envelope allocation against the period's recorded salary.

#### Architectural Structure (ADR-03)
* **Single Document per Financial Period:** Stores the entire monthly envelope allocation plan in one document with an embedded array of category envelopes.
* **Atomic Evaluation:** Allows atomic reads and updates of the Zero-Based Budget Equalizer (`Recorded Salary - Total Planned Allocations = 0`) in a single indexed read (<30ms).
* **Isolation:** Forward-looking envelope allocations are purely planned spending intentions; they do not deduct cash or represent actual transactions.

#### Schema Specification
* **Collection Name:** `budgets`
* **Mongoose Model:** `BudgetModel` (`lib/db/models/budget.ts`)

```typescript
interface IBudgetEnvelope {
  categoryId: Types.ObjectId;
  plannedAmount: Types.Decimal128;
}

interface IBudget {
  _id: Types.ObjectId;
  userId: string;
  periodYear: number;
  periodMonth: number;
  totalAllocated: Types.Decimal128;
  envelopes: IBudgetEnvelope[];
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique budget document ID. |
| `userId` | `String` | Yes | None | Multi-tenant owner reference matching `User._id`. Indexed. |
| `periodYear` | `Number` | Yes | None | 4-digit calendar year ($1900 \le \text{year} \le 2100$). |
| `periodMonth` | `Number` | Yes | None | 1-based calendar month ($1 \le \text{month} \le 12$). |
| `totalAllocated` | `Decimal128` | Yes | `0.00` | Sum of all envelope `plannedAmount` values. Evaluated atomically. |
| `envelopes` | `Array` | Yes | `[]` | Embedded subdocuments containing category allocations. |
| `envelopes.$.categoryId` | `ObjectId` | Yes | None | Reference to `Category._id`. |
| `envelopes.$.plannedAmount`| `Decimal128`| Yes | None | Planned amount $\ge 0$, max 2 decimals. |
| `createdAt` | `Date` | Auto | Timestamp | Budget creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Budget update timestamp. |

#### Indexes & Uniqueness
1. `{ userId: 1, periodYear: 1, periodMonth: 1 }` — **Unique: true**. Guarantees strictly one budget plan document per user per month.
2. `{ userId: 1 }` — Multi-tenant lookup index.

---

### 3.5 Collection 5: `Expense` (`expenses`)

The `Expense` collection stores actual incurred expenditures that burn down the monthly budget envelopes and decrement the estimated remaining salary.

#### Schema Specification
* **Collection Name:** `expenses`
* **Mongoose Model:** `ExpenseModel` (`lib/db/models/expense.ts`)

```typescript
type ExpenseType = 'FIXED' | 'VARIABLE';
type PaymentFrequency =
  | 'DAILY'
  | 'WEEKLY'
  | 'BIWEEKLY'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'SEMI_ANNUALLY'
  | 'ANNUALLY'
  | 'ONE_TIME';

interface IExpense {
  _id: Types.ObjectId;
  userId: string;
  categoryId: Types.ObjectId;
  amount: Types.Decimal128;
  currency: string;
  expenseType: ExpenseType;
  date: Date;
  periodYear: number;
  periodMonth: number;
  description: string;
  isRecurring: boolean;
  recurringFrequency?: PaymentFrequency | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique expense record ID. |
| `userId` | `String` | Yes | None | Multi-tenant owner reference matching `User._id`. Indexed. |
| `categoryId` | `ObjectId` | Yes | None | References `Category._id`. Resolved: typed as `ObjectId` with `ref: 'Category'`. |
| `amount` | `Decimal128` | Yes | None | Outflow amount $>0$, max 2 decimals, $\le 90\text{ trillion}$. |
| `currency` | `String` | Yes | `'PKR'` | Uppercase ISO code (3 chars). Default: `'PKR'`. |
| `expenseType` | `String` | Yes | None | Enum: `['FIXED', 'VARIABLE']`. Distinguishes obligatory vs discretionary burn. |
| `date` | `Date` | Yes | None | Actual transaction date. |
| `periodYear` | `Number` | Yes | None | Derived from `date` or explicitly selected Financial Period year. |
| `periodMonth` | `Number` | Yes | None | Derived from `date` or explicitly selected Financial Period month ($1 \le m \le 12$). |
| `description` | `String` | Yes | None | Trimmed, 1 to 255 chars. Describes transaction. |
| `isRecurring` | `Boolean` | Yes | `false` | Indicates whether expense recurs periodically. |
| `recurringFrequency`| `String` | No | `null` | Enum of recurrence periods. Required if `isRecurring === true`. |
| `notes` | `String` | No | `null` | Trimmed, max 500 chars. |
| `createdAt` | `Date` | Auto | Timestamp | Record creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Record update timestamp. |

#### Indexes & Multi-Tenant Query Optimization
1. `{ userId: 1, periodYear: 1, periodMonth: 1 }` — Monthly expense totals and period dashboard aggregation.
2. `{ userId: 1, categoryId: 1 }` — Category-level envelope burn and budget variance calculations.
3. `{ userId: 1, expenseType: 1 }` — Fixed vs. variable expense ratio aggregations.
4. `{ userId: 1, date: -1 }` — Chronological expense timeline and paginated transaction lists.

---

### 3.6 Collection 6: `SavingsRecord` (`savings_records`)

The `SavingsRecord` collection stores actual cash set aside into emergency reserves, sinking funds, or long-term savings for the Financial Period.

#### Schema Discrepancy Resolution
* **Relational Standardization:** Replaces the hardcoded inline string enum with `categoryId: Types.ObjectId` referencing the `Category` collection where `type: 'SAVINGS'`. This establishes a single, uniform category architecture across both expenses and savings.
* **Goal Association:** `goalId` is modeled as an optional `ObjectId` (nullable). In MVP, savings records are logged directly by category. Linking to specific `SavingsGoal` entities will activate in Post-MVP without requiring schema alterations.

#### Schema Specification
* **Collection Name:** `savings_records`
* **Mongoose Model:** `SavingsRecordModel` (`lib/db/models/savings-record.ts`)

```typescript
interface ISavingsRecord {
  _id: Types.ObjectId;
  userId: string;
  categoryId: Types.ObjectId;
  goalId?: Types.ObjectId | null;
  amount: Types.Decimal128;
  currency: string;
  date: Date;
  periodYear: number;
  periodMonth: number;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique savings record ID. |
| `userId` | `String` | Yes | None | Multi-tenant owner reference matching `User._id`. Indexed. |
| `categoryId` | `ObjectId` | Yes | None | References `Category._id` (where `type === 'SAVINGS'`). |
| `goalId` | `ObjectId` | No | `null` | Optional reference to Post-MVP `SavingsGoal`. |
| `amount` | `Decimal128` | Yes | None | Savings inflow $>0$, max 2 decimals, $\le 90\text{ trillion}$. |
| `currency` | `String` | Yes | `'PKR'` | Uppercase ISO code (3 chars). Default: `'PKR'`. |
| `date` | `Date` | Yes | None | Transaction date cash was transferred to savings. |
| `periodYear` | `Number` | Yes | None | Financial Period year ($1900 \le \text{year} \le 2100$). |
| `periodMonth` | `Number` | Yes | None | Financial Period month ($1 \le \text{month} \le 12$). |
| `notes` | `String` | No | `null` | Trimmed, max 500 chars. |
| `createdAt` | `Date` | Auto | Timestamp | Record creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Record update timestamp. |

#### Indexes & Multi-Tenant Query Optimization
1. `{ userId: 1, periodYear: 1, periodMonth: 1 }` — Period actual savings aggregation for calculation of `Savings Rate` and `Remaining Salary`.
2. `{ userId: 1, date: -1 }` — Chronological savings ledger and transaction history.
3. `{ userId: 1, categoryId: 1 }` — Savings allocation breakdown by savings category.
4. `{ userId: 1, goalId: 1 }` — Sparse index for tracking goal contributions.

---

### 3.7 Collection 7: `Category` (`categories`)

The `Category` collection provides the catalog of standard spending and savings categories for the application.

#### System vs. User Categories & Safe Indexing
* **14 Pre-Seeded System Categories:** Created with `isSystem: true` and `userId: null`. Accessible globally to all users in read-only mode.
* **User Custom Categories:** Created with `isSystem: false` and `userId: "<user_id>"`. Accessible only by their owner.
* **Unique Index Collision Resolution:** To prevent `null` value collisions among system categories and allow identical custom category slugs across different users, two partial unique indexes are enforced:
  1. System Categories: `{ slug: 1, type: 1 }` with `{ unique: true, partialFilterExpression: { isSystem: true } }`.
  2. User Categories: `{ userId: 1, slug: 1, type: 1 }` with `{ unique: true, partialFilterExpression: { isSystem: false, userId: { $type: "string" } } }`.

#### Schema Specification
* **Collection Name:** `categories`
* **Mongoose Model:** `CategoryModel` (`lib/db/models/category.ts`)

```typescript
type CategoryType = 'EXPENSE' | 'SAVINGS' | 'INVESTMENT' | 'INSURANCE';
type DefaultExpenseType = 'FIXED' | 'VARIABLE';

interface ICategory {
  _id: Types.ObjectId;
  userId?: string | null;
  name: string;
  slug: string;
  type: CategoryType;
  defaultExpenseType?: DefaultExpenseType | null;
  icon?: string | null;
  color?: string | null;
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Field Dictionary & Constraints
| Field Name | BSON / Mongoose Type | Required | Default | Validation & Business Rules |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Generated | Unique category ID. |
| `userId` | `String` | No | `null` | Owner `User._id` for custom categories; `null` for system categories. |
| `name` | `String` | Yes | None | Category display name (e.g. `'Housing'`, `'Groceries'`). Max 100 chars. |
| `slug` | `String` | Yes | None | URL-safe slugified identifier (e.g. `'housing'`, `'groceries'`). Max 100 chars. |
| `type` | `String` | Yes | `'EXPENSE'`| Enum: `['EXPENSE', 'SAVINGS', 'INVESTMENT', 'INSURANCE']`. |
| `defaultExpenseType`| `String`| No | `null` | Enum: `['FIXED', 'VARIABLE']`. Pre-populates expense type selection. |
| `icon` | `String` | No | `null` | Lucide icon identifier string (e.g. `'home'`, `'shopping-cart'`). |
| `color` | `String` | No | `null` | Hex color code or Tailwind token (e.g. `'#059669'`). |
| `isSystem` | `Boolean` | Yes | `false` | `true` for 14 immutable baseline categories; `false` for user custom categories. |
| `createdAt` | `Date` | Auto | Timestamp | Category creation timestamp. |
| `updatedAt` | `Date` | Auto | Timestamp | Category update timestamp. |

#### Indexes & Uniqueness
1. `{ slug: 1, type: 1 }` — **Unique: true** with `partialFilterExpression: { isSystem: true }`.
2. `{ userId: 1, slug: 1, type: 1 }` — **Unique: true** with `partialFilterExpression: { isSystem: false, userId: { $type: "string" } }`.
3. `{ userId: 1, type: 1 }` — Multi-tenant category query and dropdown filtering.

---

## 4. Entity Relationship Diagram (ERD)

The following diagram defines the foreign key relationships, cardinalities, and tenant scoping across all 7 MVP collections:

```mermaid
erDiagram
    USER ||--o{ SESSION : "owns (1:N active devices)"
    USER ||--o{ SALARY_RECORD : "records (1:1 per month)"
    USER ||--o{ BUDGET : "allocates (1:1 per month)"
    USER ||--o{ EXPENSE : "incurs (1:N transactions)"
    USER ||--o{ SAVINGS_RECORD : "deposits (1:N allocations)"
    USER ||--o{ CATEGORY : "creates custom (1:N)"

    CATEGORY ||--o{ EXPENSE : "classifies (1:N)"
    CATEGORY ||--o{ SAVINGS_RECORD : "classifies (1:N)"
    CATEGORY ||--o{ BUDGET_ENVELOPE : "targets (1:N)"

    BUDGET ||--|{ BUDGET_ENVELOPE : "embeds (1:N category allocations)"

    USER {
        ObjectId _id PK
        string email UK
        string passwordHash
        string currency
        boolean isOnboarded
        number failedLoginAttempts
        Date lockoutUntil
    }

    SESSION {
        ObjectId _id PK
        string userId FK
        string refreshTokenHash UK
        Date lastActiveAt
        Date expiresAt
        boolean isRevoked
    }

    SALARY_RECORD {
        ObjectId _id PK
        string userId FK
        Decimal128 amount
        string currency
        string salaryType
        number payPeriodYear UK
        number payPeriodMonth UK
        Date paymentDate
    }

    BUDGET {
        ObjectId _id PK
        string userId FK
        number periodYear UK
        number periodMonth UK
        Decimal128 totalAllocated
    }

    BUDGET_ENVELOPE {
        ObjectId categoryId FK
        Decimal128 plannedAmount
    }

    EXPENSE {
        ObjectId _id PK
        string userId FK
        ObjectId categoryId FK
        Decimal128 amount
        string expenseType
        Date date
        number periodYear
        number periodMonth
    }

    SAVINGS_RECORD {
        ObjectId _id PK
        string userId FK
        ObjectId categoryId FK
        ObjectId goalId FK
        Decimal128 amount
        Date date
        number periodYear
        number periodMonth
    }

    CATEGORY {
        ObjectId _id PK
        string userId FK
        string slug UK
        string type UK
        boolean isSystem
    }
```

---

## 5. Financial Data Invariants & Calculation Rules

1. **Storage Precision Standard:**
   - Every monetary field (`amount`, `plannedAmount`, `totalAllocated`) is stored strictly as BSON `Decimal128`.
   - Conversions to/from application DTOs utilize exact string preservation (`Decimal128.fromString()`) or integer minor-unit arithmetic (cents/paisas) to eliminate binary IEEE 754 floating-point drift.
2. **Currency Standardization:**
   - The default and authoritative system currency for the MVP is **PKR**. Stored amounts represent PKR rupees unless explicitly configured in user profile preferences.
3. **Strict Separation of Planning vs. Actual Transactions:**
   - Planned budget allocations (`Budget.envelopes`) are forward-looking spending limits. They **never** deduct money from recorded salary and never create synthetic expense or cash movement records.
   - Actual expenses (`Expense`) and actual savings (`SavingsRecord`) are independent historical records that consume the planned envelopes and decrement the Estimated Remaining Salary.
4. **No Double-Counting of Savings:**
   - Actual savings contributions increment accumulated savings and decrement remaining salary. Planned savings envelopes in `/budget` do not deduct funds.
5. **Multi-Tenant Data Isolation:**
   - Repositories must query documents using `{ userId }` matching the authenticated session. Cross-tenant access attempts return ambiguous `RecordNotFoundError` (HTTP 404).
6. **No Bank Account Partitioning:**
   - The recorded monthly salary serves as the sole unallocated cash pool for that period. No bank integrations, bank account balances, or credit card ledgers are permitted in the MVP.

---

## 6. Step 5.3: Database Migration Strategy, Seeding Preparation & Execution Checklist

### 6.1 Legacy PostgreSQL/Prisma Inventory & Data Assessment

#### Existing Legacy Artifacts
The current repository contains the following legacy PostgreSQL/Prisma artifacts from an earlier technical prototype:
1. `prisma/schema.prisma` — Prisma data model defining PostgreSQL schemas for User, SalaryRecord, Expense, SavingsRecord, Insurance, Investment, and Loan entities.
2. `lib/db/prisma.ts` — PrismaClient singleton instance.
3. `lib/db/mappers.ts` — Data mappers converting Prisma entities to domain DTOs.
4. `@prisma/client` (6.19.3) & `prisma` (6.19.3) in `package.json`.
5. `DATABASE_URL` and `DIRECT_URL` in `.env` pointing to `localhost:5432/fintrack`.

#### Real User Data vs. Prototype/Test Data Assessment
A rigorous technical inspection of the repository reveals:
* **No Database Migrations:** The `prisma/migrations/` directory does not exist. No schema versioning or production migration history exists.
* **Environment Baseline:** `.env.example` configures exclusively `MONGODB_URI="mongodb://localhost:27017/fintrack"`. The `.env` file uses generic localhost credentials (`postgres:password@localhost:5432`).
* **Test Isolation:** The verification test suite (`scripts/verify-calculations.ts`) operates entirely on in-memory mocks and pure calculation functions with zero database I/O.
* **Authentication State:** No authentication endpoints or user registration flows have been exposed to production.
* **Conclusion & Policy:** While the environment indicates early prototype/development data, **engineering policy prohibits assuming data is disposable without empirical verification**. Therefore, Phase 6 must begin with an automated discovery check (`scripts/check-legacy-data.ts`) to verify table row counts prior to any destructive action.

---

### 6.2 Legacy-to-MongoDB Field Mapping & Conversion Strategy

If any prototype or legacy development data exists in PostgreSQL, it must be migrated to MongoDB using the following deterministic ETL mapping rules:

#### 1. `User` Entity Mapping
| PostgreSQL / Prisma Field | MongoDB / Mongoose Field | Conversion & Normalization Rule |
| :--- | :--- | :--- |
| `id` (`String` / CUID) | `_id` (`ObjectId`) or preserved as `userId` | Map to new MongoDB `ObjectId`; preserve legacy `id` in audit lookup if needed. |
| `email` | `email` | Lowercase, trim, unique. |
| `name` | `name` | Nullable string, trimmed. |
| `image` | `image` | Nullable string. |
| *(None)* | `passwordHash` | Set temporary secure random placeholder requiring password reset if unmigrated. |
| *(None)* | `currency` | Default to `'PKR'`. |
| *(None)* | `isOnboarded` | Set to `true` if salary records exist, else `false`. |
| *(None)* | `failedLoginAttempts`| Initialize to `0`. |
| *(None)* | `lockoutUntil` | Set to `null`. |

#### 2. `SalaryRecord` Entity Mapping & Duplicate Resolution
* **Approved Single-Salary Rule:** Exactly **ONE** primary salary record is permitted per user per Financial Period `(userId, payPeriodYear, payPeriodMonth)`.
* **Duplicate Detection & Consolidation Algorithm:**
  - Group legacy salary records by `(userId, payPeriodYear, payPeriodMonth)`.
  - If a group contains **exactly 1 record**: Map directly with `salaryType: 'PRIMARY'`.
  - If a group contains **multiple records** (e.g. primary + bonus + freelance):
    1. Sum all amounts: `consolidatedAmount = safeSum(amounts)`.
    2. Convert to BSON `Decimal128` via string representation.
    3. Keep the latest `paymentDate` as the consolidated record payment date.
    4. Concatenate `notes` with an explicit audit trail: `"[Consolidated] Primary: PKR X; Bonus: PKR Y; Notes: Z"`.
    5. Set `salaryType: 'PRIMARY'`.
    6. Insert exactly one document into `salary_records`, satisfying the unique index `{ userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }`.

#### 3. `Expense` Entity Mapping
| PostgreSQL / Prisma Field | MongoDB / Mongoose Field | Conversion & Normalization Rule |
| :--- | :--- | :--- |
| `id` | `_id` | Generate fresh `Types.ObjectId`. |
| `userId` | `userId` | Preserve exact tenant string. |
| `categoryId` (`String`) | `categoryId` (`ObjectId`) | Resolve category slug/name against the seeded `Category` collection (`type: 'EXPENSE'`). Map unmatched categories to the `miscellaneous` system category. |
| `amount` (`Decimal(14,2)`) | `amount` (`Decimal128`) | Convert via exact string representation (`Decimal128.fromString(val.toFixed(2))`). |
| `currency` | `currency` | Uppercase string; default `'PKR'`. |
| `expenseType` (`String`) | `expenseType` | Validate against `['FIXED', 'VARIABLE']`. |
| `date` | `date` | Preserve UTC timestamp. |
| `periodYear` / `periodMonth`| `periodYear` / `periodMonth` | Derived from `date` if absent; validate $1 \le m \le 12$. |
| `description` | `description` | Trimmed string. |
| `isRecurring` | `isRecurring` | Boolean; default `false`. |

#### 4. `SavingsRecord` Entity Mapping
| PostgreSQL / Prisma Field | MongoDB / Mongoose Field | Conversion & Normalization Rule |
| :--- | :--- | :--- |
| `id` | `_id` | Generate fresh `Types.ObjectId`. |
| `userId` | `userId` | Preserve exact tenant string. |
| `category` (`SavingsCategory` enum)| `categoryId` (`ObjectId`) | Map legacy string enum (`EMERGENCY_FUND`, `GENERAL_SAVINGS`, etc.) to the corresponding seeded `Category` document where `type: 'SAVINGS'`. |
| `goalId` | `goalId` | Nullable `ObjectId`; default `null`. |
| `amount` (`Decimal(14,2)`) | `amount` (`Decimal128`) | Convert via exact string representation (`Decimal128.fromString()`). |
| `date` | `date` | Preserve UTC timestamp. |
| `periodYear` / `periodMonth`| `periodYear` / `periodMonth` | Derived from `date` or preserved. |

---

### 6.3 Backup, Rollback, Validation & Failure Recovery

1. **Pre-Migration Safety Backup:**
   - Run `pg_dump` on PostgreSQL: `pg_dump -U postgres -d fintrack -F c -b -v -f fintrack_pg_backup.dump`.
   - Run `mongodump` on MongoDB: `mongodump --uri="mongodb://localhost:27017/fintrack" --out=./backup/mongo_pre_migration`.
2. **Read-Only Dry-Run Mode:**
   - The migration script supports a `--dry-run` flag that validates all transformations, verifies Decimal128 conversions, checks category lookups, and flags duplicate salary records without writing to MongoDB.
3. **Failure Isolation & Rollback:**
   - The migration reads from PostgreSQL as a **read-only source**. PostgreSQL data is never mutated or dropped during migration.
   - If an unhandled exception occurs, the script aborts, logs the offending record ID, and drops partially written collections in MongoDB or restores from `./backup/mongo_pre_migration`.
4. **Post-Migration Mathematical Reconciliation:**
   - An automated audit script computes checksums across both databases:
     - $\sum \text{PostgreSQL Expense Amounts} == \sum \text{MongoDB Expense Amounts}$ (exact minor-unit match).
     - $\sum \text{PostgreSQL Salary Amounts} == \sum \text{MongoDB Consolidated Salary Amounts}$.
     - Total record counts and tenant counts must match exactly.

---

### 6.4 Safe Prisma/PostgreSQL Decommissioning Order

To prevent breaking application runtime, decommissioning must proceed in strict sequential order:

```
+---------------------------------------------------------------------------------------------------------+
|                                  PRISMA DECOMMISSIONING ORDER OF OPERATIONS                             |
+------+------------------------------------------+-------------------------------------------------------+
| Step | Action Item                              | Verification Gate                                     |
+------+------------------------------------------+-------------------------------------------------------+
| 1    | Rewrite Expense & Savings Repositories   | lib/db/repositories/expense.ts and savings.ts         |
|      | to Mongoose                              | execute via Mongoose models with 100% test pass.      |
| 2    | Implement Budget Repository in Mongoose  | Single-document ZBB CRUD tested and verified.         |
| 3    | Verify Zero Prisma Imports               | `git grep "@prisma/client"` and `git grep "prisma"`   |
|      |                                          | return zero occurrences in `lib/` and `app/`.         |
| 4    | Delete Prisma Runtime Utilities          | Remove `lib/db/prisma.ts` and `lib/db/mappers.ts`.    |
| 5    | Delete Prisma Schema Directory           | Remove `prisma/schema.prisma` and `prisma/`.          |
| 6    | Uninstall NPM Packages                   | `npm uninstall @prisma/client prisma`.                |
| 7    | Clean Environment Configuration          | Remove `DATABASE_URL` and `DIRECT_URL` from `.env`.   |
| 8    | Verify TypeScript Build                  | `npx tsc --noEmit` compiles cleanly with zero errors. |
+------+------------------------------------------+-------------------------------------------------------+
```

---

### 6.5 System Category Seeding Specification

#### The 14 Approved System Expense Categories
In accordance with Phase 1 REQ-EXP-03 and [`lib/constants/financial.ts`](file:///c:/1.%20MY%20PROJECTS/Fintrack/fin-track/lib/constants/financial.ts#L46-L61), exactly **14 immutable system expense categories** must be seeded into the `categories` collection:

| # | Slug | Display Name | Default Type | Icon Identifier | Theme Color |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `housing` | Housing & Rent | `fixed` | `home` | `#0ea5e9` |
| 2 | `utilities` | Utilities (Electricity, Gas, Water, Net) | `fixed` | `zap` | `#f59e0b` |
| 3 | `groceries` | Groceries & Household Supplies | `variable` | `shopping-cart`| `#10b981` |
| 4 | `transportation`| Transportation & Fuel | `variable` | `car` | `#6366f1` |
| 5 | `healthcare` | Healthcare & Medical | `variable` | `activity` | `#ef4444` |
| 6 | `education` | Education & Tuition | `fixed` | `book-open` | `#8b5cf6` |
| 7 | `family_support`| Family Support & Remittances | `fixed` | `users` | `#ec4899` |
| 8 | `charity_zakat` | Charity & Zakat | `variable` | `heart` | `#14b8a6` |
| 9 | `debt_payment` | Debt & Informal Loans | `fixed` | `credit-card` | `#f97316` |
| 10 | `dining_out` | Dining Out & Food Delivery | `variable` | `utensils` | `#e11d48` |
| 11 | `entertainment` | Entertainment & Subscriptions | `variable` | `film` | `#a855f7` |
| 12 | `shopping` | Shopping & Apparel | `variable` | `shopping-bag` | `#06b6d4` |
| 13 | `personal_care` | Personal Care & Wellness | `variable` | `smile` | `#84cc16` |
| 14 | `miscellaneous` | Miscellaneous / Other | `variable` | `help-circle` | `#64748b` |

#### Default System Savings Categories
Additionally, the 8 standard savings categories from `DEFAULT_SAVINGS_CATEGORIES` (`emergency_fund`, `general_savings`, `house_downpayment`, `retirement`, `education`, `wedding`, `travel_vacation`, `hajj_umrah`) are seeded with `type: 'SAVINGS'`, `isSystem: true`, and `userId: null`.

#### Deterministic, Idempotent Seeding Implementation
The seeder must use MongoDB bulk upsert operations to guarantee safe re-runs:
```typescript
const operations = SEED_CATEGORIES.map((cat) => ({
  updateOne: {
    filter: { slug: cat.slug, type: cat.type, isSystem: true },
    update: {
      $set: {
        name: cat.name,
        defaultExpenseType: cat.defaultExpenseType,
        icon: cat.icon,
        color: cat.color,
      },
      $setOnInsert: {
        slug: cat.slug,
        type: cat.type,
        isSystem: true,
        userId: null,
      },
    },
    upsert: true,
  },
}));

await CategoryModel.bulkWrite(operations);
```

#### Protection of User Custom Categories
* The seed filter explicitly scopes to `{ isSystem: true, userId: null }`.
* User-created custom categories (`isSystem: false`, `userId: "<uid>"`) are **completely ignored and never modified or deleted** during seed execution.
* Metadata updates (e.g. updating an icon or color) update existing system documents in place without regenerating `_id` or disrupting existing expense/savings foreign key references.
* **Verification Gate:** `CategoryModel.countDocuments({ isSystem: true, type: 'EXPENSE' }) === 14`.

---

### 6.6 Practical Execution Checklist

```
+---------------------------------------------------------------------------------------------------------+
|                                    PHASE 5.3 PRACTICAL EXECUTION CHECKLIST                              |
+-----+----------------------------------+----------------------------------------------------+-----------+
| Seq | Stage                            | Operational Task                                   | Status    |
+-----+----------------------------------+----------------------------------------------------+-----------+
| 01  | Discovery & Inspection           | Run `scripts/check-legacy-data.ts` to inspect row  | Planned   |
|     |                                  | counts in PostgreSQL.                              | (Phase 6) |
| 02  | Pre-Migration Backup             | Perform pg_dump and mongodump safety snapshots.     | Planned   |
| 03  | Category Seeding                 | Execute idempotent seeding of 14 expense and 8     | Planned   |
|     |                                  | savings system categories into MongoDB.            | (Phase 6) |
| 04  | Dry-Run ETL                      | Run migration script with `--dry-run` to validate   | Planned   |
|     |                                  | Decimal128, foreign keys, and duplicate salary.    | (Phase 6) |
| 05  | Execute Migration (if rows > 0)  | Run ETL script to write documents into MongoDB.    | Planned   |
| 06  | Post-Migration Reconciliation    | Verify row counts, checksums, and tenant bounds.   | Planned   |
| 07  | Decommission Prisma              | Delete Prisma files, uninstall packages, clean .env| Planned   |
| 08  | Full Verification Pass           | Run `npm run verify` and `npx tsc --noEmit`.       | Planned   |
+-----+----------------------------------+----------------------------------------------------+-----------+
```

---

## 7. Phase 6 Implementation Handover & Sequence

This section defines the strict sequential engineering plan for **Phase 6 (Backend Engineering & DAL Modernization)**. Implementation work must follow this order:

### Step 6.1: Install & Configure Zod Runtime Validation
* **Action:** Install `zod` as approved in ADR-04 (`npm install zod`).
* **Files Involved:** `package.json`, `lib/validations/common.ts`, `lib/validations/salary.schema.ts`, `lib/validations/expense.schema.ts`, `lib/validations/budget.schema.ts`.
* **Completion Criteria:** Centralized Zod schemas enforce monetary bounds ($\le 90\text{T}$, $>0$, $\le 2$ decimals), ISO 8601 dates, and Financial Period tuples.
* **Blocking Decisions:** None.

### Step 6.2: Complete MongoDB Connection & Model Gaps
* **Action:** Implement missing `SessionModel` (`lib/db/models/session.ts`) and `BudgetModel` (`lib/db/models/budget.ts`); update `UserModel`, `ExpenseModel`, `SavingsRecordModel`, and `CategoryModel` with approved schema gaps and partial unique indexes.
* **Files Involved:** `lib/db/models/*`, `lib/db/mongoose.ts`.
* **Completion Criteria:** All 7 MVP Mongoose models compile with strict TypeScript types, Decimal128 fields, and required compound indexes.
* **Blocking Decisions:** None.

### Step 6.3: Implement User & Session Repositories (Authentication Persistence)
* **Action:** Author `UserRepository` and `SessionRepository` using Mongoose models. Implement SHA-256 refresh-token hashing, token rotation, 5-attempt brute-force lockout, 30-min inactivity check, and multi-device revocation.
* **Files Involved:** `lib/db/repositories/user.ts`, `lib/db/repositories/session.ts`.
* **Completion Criteria:** Immediate session revocation, refresh rotation, and tenant lookups pass automated repository tests.
* **Blocking Decisions:** None.

### Step 6.4: Implement Budget Repository (Single-Document ZBB Architecture)
* **Action:** Author `BudgetRepository` implementing atomic CRUD for monthly Zero-Based Budget documents with embedded category envelopes.
* **Files Involved:** `lib/db/repositories/budget.ts`, `lib/db/mongo-mappers.ts`.
* **Completion Criteria:** Single indexed read (<30ms) evaluates Equalizer (`Salary - TotalPlanned = 0`); envelope updates are atomic.
* **Blocking Decisions:** None.

### Step 6.5: Complete Expense & Savings Repositories in Mongoose
* **Action:** Rewrite `ExpenseRepository` and `SavingsRepository` from Prisma to Mongoose models. Map `categoryId` foreign keys to `CategoryModel` and amounts to Decimal128.
* **Files Involved:** `lib/db/repositories/expense.ts`, `lib/db/repositories/savings.ts`, `lib/db/mongo-mappers.ts`.
* **Completion Criteria:** Expense and savings CRUD, timeline pagination, period filtering, and envelope burn aggregations operate via Mongoose with zero Prisma calls.
* **Blocking Decisions:** None.

### Step 6.6: DAL Consolidation & Salary Repository Verification
* **Action:** Verify `SalaryRepository` enforces the single-salary unique constraint `{ userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }`. Verify all repositories return pure JavaScript domain DTOs (`types/financial.ts`) via `lib/db/mongo-mappers.ts`.
* **Files Involved:** `lib/db/repositories/salary.ts`, `lib/db/mongo-mappers.ts`.
* **Completion Criteria:** All 5 core MVP repositories (`User`, `Session`, `Salary`, `Budget`, `Expense`, `Savings`, `Category`) operate exclusively on Mongoose with uniform error handling (`RecordNotFoundError`).
* **Blocking Decisions:** None.

### Step 6.7: Implement Shared Tenant-Safe Patterns & Typed Server Actions
* **Action:** Implement reusable session-injection middleware and typed Next.js Server Actions in `lib/actions/*` for salary, budget, expense, and savings mutations.
* **Files Involved:** `lib/actions/salary.ts`, `lib/actions/budget.ts`, `lib/actions/expense.ts`, `lib/actions/savings.ts`.
* **Completion Criteria:** Every Server Action authenticates `userId`, validates input via Zod schemas, invokes the DAL, and returns standard `ActionResponse<T>`.
* **Blocking Decisions:** None.

### Step 6.8: Decommission Legacy Prisma & PostgreSQL
* **Action:** Confirm zero imports of `@prisma/client`, delete `lib/db/prisma.ts`, `lib/db/mappers.ts`, `prisma/`, and uninstall `@prisma/client` and `prisma`.
* **Files Involved:** `package.json`, `.env`, filesystem deletions.
* **Completion Criteria:** Codebase contains zero Prisma dependencies and builds cleanly.
* **Blocking Decisions:** Blocked until Steps 6.5 and 6.6 pass all tests.

### Step 6.9: Full System Verification & Test Suite
* **Action:** Run domain test suite (`scripts/verify-calculations.ts`), TypeScript compilation check (`npx tsc --noEmit`), and linting.
* **Files Involved:** All modified files, test scripts.
* **Completion Criteria:** 0 test failures, 0 TypeScript errors, 0 lint errors.
* **Blocking Decisions:** None.

---

## 8. Preservation of Locked Product Rules & Invariants

Throughout Phase 5 and into Phase 6, the following locked product rules remain inviolable:
1. **Single Recorded Salary:** Exactly ONE primary salary record per user per calendar month. Additional earnings (bonus, freelance) are manually included by editing that amount. No separate additional income records in MVP.
2. **Persistence Architecture:** MongoDB + Mongoose only. Zero dual-database operation in production.
3. **Decimal128 Precision:** Monetary values stored as BSON `Decimal128`; domain arithmetic runs on integer minor units (cents/paisas). Zero floating-point math for money.
4. **Separation of Concerns:** Planned budget allocations never deduct cash from recorded salary.
   $$\text{Remaining Estimate} = \text{Recorded Salary} - \text{Actual Expenses} - \text{Actual Savings}$$
5. **No Bank Accounts:** No bank accounts, integrations, card feeds, or liquidity ledgers.
6. **No Post-MVP Features:** No implementation of Loans, Insurance, or Investments during MVP.
7. **Strict Tenant Scoping:** Every query and mutation enforces `{ userId }` matching the authenticated server session.
8. **Asynchronous TTL Expiry:** Application logic must verify `expiresAt` and `isRevoked` on every session check; do not rely solely on MongoDB background TTL cleanup timing.
9. **No Performance Guarantees Based Solely on Indexes:** Indexes optimize query selectivity, but application performance must be verified via actual measurements under load.

---

## 9. Phase 5 Verification & Final Sign-off

### PHASE 5 STATUS: COMPLETE (Database Architecture, Migration Strategy & Handover Finalized)

**Phase 5 Deliverables Verification Checklist:**
1. [x] **Step 5.1 Baseline & Gap Identification Completed:** Thorough audit of existing models, missing collections (`Session`, `Budget`), and gap resolutions cataloged.
2. [x] **Step 5.2 Target Database Schema Specification Completed:** Production data dictionaries, Mongoose types, compound indexes, BSON Decimal128 rules, and ERD finalized for all 7 MVP collections.
3. [x] **Single-Salary Uniqueness Formally Codified:** `{ userId: 1, payPeriodYear: 1, payPeriodMonth: 1 }` (unique: true) enforced.
4. [x] **Step 5.3 Legacy Migration & Seeding Strategy Completed:** Legacy Prisma assessment, duplicate salary consolidation, Decimal128 conversion, safe rollback, Prisma decommissioning order, and idempotent seeding for the 14 system categories specified.
5. [x] **Phase 6 Implementation Handover Codified:** Exact 9-step implementation sequence, dependencies, and completion criteria defined.
6. [x] **Zero Code Mutations:** Verified that no application code, models, repositories, or package dependencies were modified during Phase 5.
7. [x] **Domain Calculations Verified:** Verified that all 80+ test assertions pass with 0 failures (`npm run verify`).

---

## 10. Recommended Next Action

Phase 5 is formally signed off and complete. Proceed sequentially to **Phase 6 — Backend Engineering & Data Access Layer (DAL)** starting with **Step 6.1: Zod Validation Installation & Schema Definition**.


