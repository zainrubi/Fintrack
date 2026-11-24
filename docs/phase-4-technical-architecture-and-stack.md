# FINTRACK — PHASE 4: TECHNICAL ARCHITECTURE & STACK

**Project:** Fintrack (Personal Salary & Wealth Management Web Application)  
**Engineering Council:** Senior Software Architect, Database Architect, Frontend Architect, Security Engineer, DevOps Lead  
**Workflow Stage:** Phase 4 — Technical Architecture & Stack (Complete: Steps 4.1, 4.2 & 4.3)  
**Document Status:** **PHASE 4 STATUS: COMPLETE** (Technology Stack Frozen & Handover Finalized)  
**Document Version:** 2.0.0 (Phase 4 Final — Technical Architecture & Stack Baseline)  
**Date:** November 2026  

---

## 1. Executive Summary & Purpose

This document establishes the canonical **Technical Architecture and Technology Stack Baseline** for the Fintrack web application. 

It conducts an exhaustive architectural audit of the current repository state, documents the verified implementation status of all technologies, defines the target layer responsibilities and data flow boundaries, enforces confirmed financial domain invariants, and catalogs critical architectural gaps and risks that must be resolved in subsequent engineering phases.

---

## 2. Verified Technology Stack Baseline

The following inventory details the actual technologies, packages, and frameworks present in the repository as verified through source inspection and test execution. Technologies are strictly classified by their verified implementation state.

```
+---------------------------------------------------------------------------------------------------------+
|                                  FINTRACK VERIFIED TECHNOLOGY STACK                                      |
+--------------------------+-----------------------+------------------------+-----------------------------+
| Layer / Subsystem        | Technology / Package  | Verified Version       | Implementation Status       |
+--------------------------+-----------------------+------------------------+-----------------------------+
| Full-Stack Framework     | Next.js (App Router)  | 16.4.1                 | Implemented                 |
| UI Library / Engine      | React & React DOM     | 19.3.0                 | Implemented                 |
| Language & Compiler      | TypeScript            | 5.x ("strict": true)   | Implemented                 |
| Styling & Theme Engine   | Tailwind CSS          | 4.x (@tailwindcss/turbopack) | Implemented           |
| Typography Stack         | Geist Sans / Mono     | Next.js Variable Fonts | Implemented                 |
| Database Engine (Target) | MongoDB               | Wire Protocol          | Implemented                 |
| Object Document Mapper   | Mongoose              | 9.11.2                 | Implemented (Target)        |
| Legacy Database Layer    | Prisma / PostgreSQL   | 6.19.3                 | Deprecated Legacy Artifact  |
| Domain Precision Engine  | Minor-Unit Arithmetic | Pure TypeScript        | Implemented                 |
| MongoDB Precision Layer  | Decimal128 Converters | MongoDB Native BSON    | Implemented                 |
| Data Access Layer (DAL)  | Mongoose Repositories | Custom DAL Pattern     | Partially Implemented       |
| Authentication & Session | Auth.js / NextAuth    | None in package.json   | Not Implemented (Planned)   |
| Centralized Validation   | Zod                   | None in package.json   | Not Implemented (Planned)   |
| Verification & Tests     | TSX Test Runner       | npx tsx scripts/       | Implemented (1560+ lines)   |
+--------------------------+-----------------------+------------------------+-----------------------------+
```

### 2.1 Detailed Technology Status Breakdown

#### 1. Next.js 16.4.1 & React 19.3.0 (Implemented)
- **Architecture:** App Router architecture with server components by default, client components designated via `'use client'`, and server-side layout wrapping (`app/layout.tsx`, `app/(app)/layout.tsx`).
- **Build Engine:** Configured with `@tailwindcss/turbopack` in `devDependencies`.
- **Current Routes:** Root `app/page.tsx` and 9 placeholder routes in `app/(app)/*` rendering `PlaceholderCard` components. Real interactive UI pages are not yet implemented.

#### 2. TypeScript 5.x (Implemented)
- **Configuration:** Enforced with strict typing (`"strict": true`, `"noImplicitAny": true`, `"exactOptionalPropertyTypes": false`).
- **Domain Types:** Canonical interfaces defined in `types/financial.ts` covering core entities (`SalaryRecord`, `ExpenseRecord`, `SavingsGoal`, `SavingsRecord`, `Category`, `User`, `FinancialProfile`).

#### 3. Tailwind CSS v4 & Typography (Implemented)
- **Engine:** Tailwind CSS v4 utilizing `@import "tailwindcss";` and `@theme inline` in `app/globals.css`.
- **Theme Tokens:** Preconfigured root variables for Slate canvas neutrals (`--background: #f8fafc`, `--foreground: #0f172a`, `--card: #ffffff`, `--border: #e2e8f0`) and Emerald brand tokens (`--brand-50` through `--brand-800`).
- **Typography:** Configured with `Geist` (Sans) and `Geist Mono` font variables in `app/layout.tsx`.

#### 4. MongoDB & Mongoose 9.11.2 (Target Database Architecture — Implemented)
- **Connection Layer (`lib/db/mongoose.ts`):** Production-ready Mongoose singleton connection manager with runtime client-side execution guards (`typeof window !== 'undefined'`), hot-reload global caching (`globalThis.mongooseCache`), and fail-fast environment variable validation.
- **Precision Layer (`lib/db/decimal.ts`):** Lossless `Decimal128` converters enforcing monetary bounds (`<= 90 trillion currency units`), rejecting negative values, sub-cent fraction guards (>2 decimal places), and `safeNumberToDecimal` utilities.
- **Mongoose Schemas & Models (`lib/db/models/`):** 13 compiled Mongoose models utilizing `Decimal128` monetary representations and compound indexing on `[userId, periodYear, periodMonth]`.
  - Implemented: `User`, `FinancialProfile`, `Category`, `SalaryRecord`, `ExpenseRecord`, `SavingsGoal`, `SavingsRecord`, `InvestmentAsset`, `InvestmentRecord`, `InsurancePolicy`, `InsurancePayment`, `Loan`, `LoanRepayment`.
  - **Identified Gap:** Missing dedicated `Budget` Mongoose schema and model.

#### 5. Legacy Prisma 6.19.3 & PostgreSQL Artifacts (Deprecated Legacy State)
- **State in Repository:** `prisma/schema.prisma`, `lib/db/prisma.ts`, `lib/db/mappers.ts`, and `@prisma/client` are present in the repository.
- **Evaluation:** As formally decided in Phase 1 (Section 13, RSK-01), PostgreSQL and Prisma are legacy artifacts from an earlier iteration. Mongoose + MongoDB is the authoritative target architecture. Prisma remains active only because four legacy repositories still import it.

#### 6. Data Access Layer (DAL) & Repositories (Partially Implemented)
- **Mongoose-Based DAL:** `SalaryRepository` (`lib/db/repositories/salary.ts`) is fully migrated to Mongoose. It features strict tenant isolation (`userId` scoping on all queries), runtime input validation, pagination capping (max 100/page, default 20), Decimal128 conversion, and ambiguous `RecordNotFoundError` returns on unauthorized access.
- **Legacy Prisma-Based DAL:** `ExpenseRepository` (`expense.ts`), `SavingsRepository` (`savings.ts`), `InsuranceRepository` (`insurance.ts`), and `InvestmentRepository` (`investment.ts`) still import `@prisma/client`.
- **Missing DAL Modules:** `BudgetRepository` is missing entirely (MVP blocker for Phase 5/6); `LoanRepository` is missing entirely (scheduled for Post-MVP).

#### 7. Pure Domain Calculation Engine (Implemented)
- **Module (`lib/calculations/financial.ts`):** Pure deterministic calculation functions independent of React, UI, and Database.
- **Drift Protection:** Eliminates IEEE 754 floating-point drift by converting amounts to integer minor units (cents/paisa: `amount * 100`) before mathematical operations (`toMinorUnits`, `fromMinorUnits`, `safeAdd`, `safeSubtract`, `safeSum`).
- **Defensive Math:** Built-in guards safely return `0` on division-by-zero, `NaN`, or `Infinity`.
- **Identified Gap:** Snapshot calculation currently includes Post-MVP fields (investments, loans, insurance) in `remainingIncome` and `totalAllocated`. Must be aligned with the approved MVP kernel in Phase 4/6.

#### 8. Authentication & Authorization (Not Implemented / Planned for Phase 8)
- No auth library (`next-auth`, `@auth/core`) is installed in `package.json`.
- No root `middleware.ts` exists for route protection.
- However, tenant isolation invariants are implemented and verified in the DAL (`lib/db/repositories/salary.ts`).

#### 9. Test & Verification Infrastructure (Implemented)
- **Test Runner (`scripts/verify-calculations.ts`):** 1,563-line standalone verification suite executing via `npm run verify` (`npx tsx scripts/verify-calculations.ts`).
- **Coverage:** Contains 80+ rigorous assertions testing minor-unit arithmetic, formatting utilities, Decimal128 conversions, Mongoose model schemas, repository input validation, tenant isolation scoping, and error handling. Verified passing with **0 failures**.

---

## 3. Technical Architecture Overview & Layer Responsibilities

Fintrack enforces a strict **4-Tier Clean Architecture** with unidirectional data flow and strong abstraction boundaries:

### 3.1 Four-Layer System Architecture Diagram (Mermaid)

The following Mermaid diagram visualizes Fintrack's four architectural layers, their data flow pathways, and explicitly distinguishes **Implemented** production components from **Planned** MVP modules and **Legacy** artifacts scheduled for removal:

```mermaid
flowchart TD
    subgraph Layer1["1. Presentation Layer (Next.js 16 App Router)"]
        L1_Shell["Application Shell Layout (components/layout/*) [Implemented]"]
        L1_Pages["App Router Page Views (app/(app)/*, app/(auth)/*) [Planned / Stubs]"]
        L1_Client["Interactive Client UI & FAB (Period Selector, Modals, Forms) [Planned]"]
        L1_Actions["Server Actions & Form Mutation Handlers [Planned]"]
        
        L1_Shell --> L1_Pages
        L1_Pages --> L1_Client
        L1_Client --> L1_Actions
    end

    subgraph Layer2["2. Domain Layer (Pure Business Logic & Calculations)"]
        L2_Calc["Pure Financial Calculations (lib/calculations/financial.ts) [Implemented]"]
        L2_Minor["Minor-Unit Arithmetic & IEEE 754 Drift Guards [Implemented]"]
        L2_ZBB["Zero-Based Budget Equalizer (Income - Allocations = 0) [Implemented]"]
        L2_Kernel["MVP Calculation Kernel (Salary - Expenses - Savings) [Implemented]"]
        L2_Excess["Excess Outflow Presentation Rule (PKR 0 + Warning) [Implemented]"]

        L2_Minor --> L2_Calc
        L2_Calc --> L2_ZBB
        L2_Calc --> L2_Kernel
        L2_Kernel --> L2_Excess
    end

    subgraph Layer3["3. Data Access Layer (Repositories & Tenant Authorization)"]
        L3_Salary["SalaryRepository (Mongoose + Decimal128) [Implemented - Target DAL]"]
        L3_Mappers["Domain Mappers (lib/db/mongo-mappers.ts) [Implemented]"]
        L3_Tenant["Multi-Tenant Isolation Scoping & Pagination Normalizer [Implemented]"]
        L3_Budget["BudgetRepository [Not Implemented - Planned MVP]"]
        L3_Legacy["Expense, Savings, Ins, Inv Repos (lib/db/repositories/*) [Legacy Prisma - To Be Migrated]"]

        L3_Tenant --> L3_Salary
        L3_Salary --> L3_Mappers
        L3_Tenant -.-> L3_Budget
        L3_Tenant -.-> L3_Legacy
    end

    subgraph Layer4["4. Persistence Layer (Mongoose & Database)"]
        subgraph TargetDB["Target Architecture: MongoDB + Mongoose (Authoritative)"]
            L4_Conn["Mongoose Connection Singleton (lib/db/mongoose.ts) [Implemented]"]
            L4_Decimal["Decimal128 Precision Engine (lib/db/decimal.ts) [Implemented]"]
            L4_Models["13 Mongoose Models (lib/db/models/*) [Implemented]"]
            L4_BudgetModel["Budget Mongoose Model [Not Implemented - Planned MVP]"]
            L4_Mongo["MongoDB Database (Compound Indexed Collections) [Target DB Engine]"]

            L4_Conn --> L4_Decimal
            L4_Decimal --> L4_Models
            L4_Models --> L4_Mongo
            L4_BudgetModel -.-> L4_Mongo
        end

        subgraph LegacyDB["Legacy Artifacts (Scheduled for Removal)"]
            L4_Prisma["Prisma Client & schema.prisma (PostgreSQL) [Legacy - To Be Removed]"]
        end
    end

    %% Data Flow Connections Between Layers
    L1_Actions -->|"Invokes Mutations with Session Context"| L2_Calc
    L1_Pages -->|"Requests Computed Financial Snapshot"| L2_Calc
    L1_Actions -->|"Dispatches Validated Input Contracts"| L3_Tenant
    
    L2_Calc -->|"Returns Pure Computed Metrics to UI"| L1_Pages
    
    L3_Salary -->|"Supplies Raw Period Records to Calculation Engine"| L2_Calc
    L3_Mappers -->|"Emits Typed Domain DTOs to Presentation"| L1_Pages
    
    L3_Salary -->|"Mongoose CRUD Queries (userId Scoped)"| L4_Models
    L3_Budget -.->|"Budget CRUD Operations"| L4_BudgetModel
    L3_Legacy -.->|"Legacy Queries (To Be Replaced in Phase 6)"| L4_Prisma

    classDef implemented fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#065f46;
    classDef planned fill:#f8fafc,stroke:#64748b,stroke-width:2px,stroke-dasharray: 5 5,color:#334155;
    classDef legacy fill:#fff1f2,stroke:#e11d48,stroke-width:2px,stroke-dasharray: 3 3,color:#9f1239;
    classDef targetDb fill:#f0fdf4,stroke:#16a34a,stroke-width:2px,color:#14532d;

    class L1_Shell,L2_Calc,L2_Minor,L2_ZBB,L2_Kernel,L2_Excess,L3_Salary,L3_Mappers,L3_Tenant,L4_Conn,L4_Decimal,L4_Models,L4_Mongo implemented;
    class L1_Pages,L1_Client,L1_Actions,L3_Budget,L4_BudgetModel planned;
    class L3_Legacy,L4_Prisma legacy;
    class TargetDB targetDb;
```

### 3.2 Tier Boundary & Contract Specification

```
+---------------------------------------------------------------------------------------------------------+
|                                    FINTRACK 4-TIER ARCHITECTURE MAP                                     |
+---------------------------------------------------------------------------------------------------------+
| [ TIER 1: PRESENTATION & CLIENT WORKSPACE ]                                                             |
| - App Router Pages: app/(app)/*, app/(auth)/*                                                           |
| - Server Components: Initial data loading, layout wrapping, SEO, fast SSR (< 300ms)                     |
| - Client Components: FinancialPeriodSelector, interactive forms, modals, FAB, tables                    |
| - Server Actions: Direct mutations invoked via form actions or client event handlers                    |
+---------------------------------------------------------------------------------------------------------+
                                           │   ▲
                  Server Action Calls /    │   │  Typed Domain DTOs
                  Props Injection          ▼   │
+---------------------------------------------------------------------------------------------------------+
| [ TIER 2: DOMAIN ENGINE & BUSINESS CALCULATIONS ]                                                       |
| - Pure Financial Functions: lib/calculations/financial.ts                                               |
| - Zero-Based Budgeting Equalizer: Income - Allocations = Unallocated Budget Pool                         |
| - MVP Calculation Kernel: Remaining = Recorded Salary - Actual Expenses - Actual Savings               |
| - Presentation Transformers: Excess outflow warnings, health ratios, formatting utilities              |
+---------------------------------------------------------------------------------------------------------+
                                           │   ▲
                  Validated Domain Types / │   │  Computed Snapshots /
                  Calculation Payloads     ▼   │  Safe Numbers
+---------------------------------------------------------------------------------------------------------+
| [ TIER 3: DATA ACCESS LAYER (DAL) & REPOSITORIES ]                                                      |
| - Repository Contracts: lib/db/repositories/*                                                           |
| - Multi-Tenant Authorization: Every query and mutation strictly scoped by userId                       |
| - Input Validation & Sanitization: Monetary boundaries (<= 90T, 2 decimals), period bounds               |
| - Pagination Normalizer: Hard cap 100/page, default 20/page, bounded skip/limit                         |
| - Domain Mappers: lib/db/mongo-mappers.ts (Converts Decimal128 BSON docs to clean domain types)         |
+---------------------------------------------------------------------------------------------------------+
                                           │   ▲
                  Mongoose Queries /       │   │  Mongoose Documents /
                  Decimal128 Payloads      ▼   │  BSON Cursor Streams
+---------------------------------------------------------------------------------------------------------+
| [ TIER 4: PERSISTENCE & DATABASE LAYER ]                                                                |
| - Connection Singleton: lib/db/mongoose.ts (Global caching, hot-reload safety)                          |
| - Mongoose Schemas & Models: lib/db/models/* (Decimal128 currency fields)                               |
| - MongoDB Database: Compound indexed collections on (userId, periodYear, periodMonth)                   |
+---------------------------------------------------------------------------------------------------------+
```

### 3.3 Layer Communication & Dependency Rules
1. **Unidirectional Dependency:** Dependencies flow downward only: `Presentation → Domain → Repositories → Models / DB`. Presentation never queries Mongoose models directly; models never import repositories.
2. **Data Transfer Object (DTO) Cleanliness:** The DAL returns pure JavaScript/TypeScript domain objects (`types/financial.ts`). Mongoose-specific artifacts (`_id`, `__v`, `Decimal128`) are strictly converted in `lib/db/mongo-mappers.ts` before reaching Presentation or Calculation layers.
3. **Purity of Domain Calculations:** The calculation layer (`lib/calculations/financial.ts`) is completely isolated. It imports zero database dependencies, zero React dependencies, and zero network libraries.
4. **Tenant Context Propagation:** Authenticated user context (`userId`) is extracted securely from the server session and passed down into DAL repositories. The DAL never trusts client-supplied tenant identifiers.

---

## 4. Enforcement of Confirmed Product Decisions

The architecture strictly adheres to all foundational requirements approved in Phase 1 v2.0.0, Phase 2 v2.0.0, and Phase 3 v1.3.0:

```
+----+------------------------------------+---------------------------------------------------------------+
| #  | Approved Product Decision          | Technical Architecture Enforcement Mechanism                  |
+----+------------------------------------+---------------------------------------------------------------+
| 01 | MongoDB + Mongoose Standard        | Mongoose singleton connection; Decimal128 storage; Prisma is  |
|    |                                    | marked deprecated and scheduled for full removal in Phase 6.  |
+----+------------------------------------+---------------------------------------------------------------+
| 02 | Manual Primary Salary Recording    | Manual numeric entry; single primary salary per period in MVP;|
|    |                                    | zero banking verification, zero Pending/Received states.      |
+----+------------------------------------+---------------------------------------------------------------+
| 03 | Calendar-Month Financial Period    | Authoritative (periodYear, periodMonth) stored on documents;  |
|    |                                    | indexed compound lookups; zero date-based period inference.   |
+----+------------------------------------+---------------------------------------------------------------+
| 04 | Sequential Record Outflow Gating   | Outflow forms require active period with recorded salary;     |
|    |                                    | DAL & UI block expense/savings logging if salary is missing.  |
+----+------------------------------------+---------------------------------------------------------------+
| 05 | Zero-Based Budgeting (ZBB) Model   | Dedicated Budget entity; Unallocated Pool: Income - Allocations|
|    |                                    | = 0; allocations completely decoupled from actual spend/saved.|
+----+------------------------------------+---------------------------------------------------------------+
| 06 | Savings Non-Expense Accounting     | Goal contributions increment goal balance & savings rate;     |
|    |                                    | decrements remaining salary; strictly never added to expenses.|
+----+------------------------------------+---------------------------------------------------------------+
| 07 | MVP Calculation Kernel Boundary    | Remaining = Salary - Expenses - Savings; balance sheet modules|
|    |                                    | (Loans, Insurance, Investments) excluded from MVP kernel.     |
+----+------------------------------------+---------------------------------------------------------------+
| 08 | Excess Outflow Presentation Rule   | Outflows > Salary preserves signed value internally, displays |
|    |                                    | PKR 0 as primary KPI, and renders explicit warning banner.    |
+----+------------------------------------+---------------------------------------------------------------+
| 09 | Independent Historical Revisions   | Isolated monthly ledgers; modifying older months updates that |
|    |                                    | month and cross-period raw aggregates without mutating others.|
+----+------------------------------------+---------------------------------------------------------------+
| 10 | Multi-Tenant Data Isolation        | Strict userId scoping on every query; unauthorized queries    |
|    |                                    | return ambiguous RecordNotFoundError (HTTP 404).              |
+----+------------------------------------+---------------------------------------------------------------+
| 11 | Zero Banking Features              | No bank accounts, bank balances, automated screen scraping,   |
|    |                                    | account transfers, or banking ledger reconciliation.          |
+----+------------------------------------+---------------------------------------------------------------+
```

---

## 5. Architectural Inconsistencies & Technical Gaps Identified

The architectural audit identified six significant technical gaps in the current implementation that must be addressed during Phase 4 ADRs, Phase 5 Database Modeling, and Phase 6 Backend Engineering:

```
+---------------------------------------------------------------------------------------------------------+
|                                    IDENTIFIED ARCHITECTURAL GAPS                                        |
+----+----------------------------------+----------+------------------------------------------------------+
| #  | Gap Description                  | Severity | Target Phase for Resolution                          |
+----+----------------------------------+----------+------------------------------------------------------+
| 01 | Dual-Database Architecture Split | CRITICAL | Phase 6 (Migrate expense & savings repos to Mongoose)|
| 02 | Missing Dedicated Budget Schema  | CRITICAL | Phase 5 (Data Modeling: Create Budget Mongoose model)|
| 03 | Calculation Kernel Scope Bloat   | HIGH     | Phase 4/6 (Scope calculations to MVP Salary/Exp/Sav) |
| 04 | Missing Authentication & Session | CRITICAL | Phase 8 (Install & configure Auth.js + middleware)   |
| 05 | Date-Based Period Inference Bug  | HIGH     | Phase 6 (Eliminate date derivation in legacy DAL)    |
| 06 | Placeholder UI Route Stubs       | MEDIUM   | Phase 7 (Construct interactive Next.js page views)   |
+----+----------------------------------+----------+------------------------------------------------------+
```

### 5.1 Deep-Dive on Critical Architectural Gaps

#### Gap 01: Dual-Database Duality (Critical Technical Debt)
- **Current State:** `SalaryRepository` is built on Mongoose + MongoDB, whereas `ExpenseRepository`, `SavingsRepository`, `InsuranceRepository`, and `InvestmentRepository` are built on Prisma + PostgreSQL.
- **Risk:** Runtime crashes if environment lacks PostgreSQL connection; architectural confusion; dual ORM memory overhead.
- **Resolution Plan:** In Phase 6, rewrite `ExpenseRepository` and `SavingsRepository` to use Mongoose models (`lib/db/models/expense.ts`, `savings-record.ts`), following the production pattern established in `lib/db/repositories/salary.ts`. Decommission Prisma and PostgreSQL completely.

#### Gap 02: Missing Dedicated `Budget` Model (Critical MVP Gap)
- **Current State:** Zero-Based Budgeting is a core MVP requirement (Phase 1, 2, 3), but there is currently no `Budget` schema in `lib/db/models/` and no `BudgetRepository` in `lib/db/repositories/`.
- **Risk:** Inability to store planned category envelope allocations independently of actual expenses.
- **Resolution Plan:** In Phase 5 (Database & Data Modeling), design and implement the `Budget` Mongoose schema with `userId`, `periodYear`, `periodMonth`, `totalAllocated`, and `envelopes` array (categoryId, plannedAmount). Implement `BudgetRepository` in Phase 6.

#### Gap 03: Domain Calculation Kernel Scope Expansion (High Severity)
- **Current State:** `lib/calculations/financial.ts` currently computes `remainingIncome` by subtracting investments, loans, and insurance in addition to expenses and savings.
- **Risk:** Contaminates MVP math with Post-MVP fields; triggers calculation errors or NaN when Post-MVP records are empty.
- **Resolution Plan:** Refactor the calculation kernel to strictly reflect the approved MVP formula:
  $$\text{Recorded Salary Remaining (Estimate)} = \text{Recorded Salary} - \text{Actual Expenses} - \text{Actual Savings}$$
  Move balance sheet calculations to isolated Post-MVP utility functions.

#### Gap 04: Date-Based Period Inference in Legacy DAL (Domain Invariant Violation)
- **Current State:** In legacy `lib/db/repositories/expense.ts` (lines 39-40), `periodYear` and `periodMonth` are optional, and test 10g-h in `scripts/verify-calculations.ts` derives them from `date.getFullYear()` and `date.getMonth() + 1`.
- **Risk:** Violates the foundational Phase 1/2 mandate: *The application must NEVER infer the Financial Period from transaction dates.*
- **Resolution Plan:** In Phase 6, make `periodYear` and `periodMonth` mandatory inputs in `CreateExpenseInput`. The DAL must associate records strictly with the explicitly supplied user-selected Financial Period.

---

# PART II — STEP 4.2: ARCHITECTURAL DECISION RECORDS (ADRS) & COMPONENT BOUNDARIES

## 6. Architectural Decision Records (ADRs)

The following Architectural Decision Records (ADRs) establish the formal technical standards, persistence patterns, and layer boundaries for Fintrack. Decisions derived directly from approved Phase 1, Phase 2, and Phase 3 requirements are marked **APPROVED / FINALIZED**. Decisions involving technical trade-offs not explicitly mandated in upstream baselines are marked **DECISION REQUIRING USER APPROVAL** with senior architectural recommendations provided.

---

### ADR-01: Target Database Architecture & Legacy Prisma Decommissioning
- **Status:** **APPROVED / FINALIZED** (Confirmed by Phase 1 Section 13, RSK-01)
- **Context:**
  The current repository exhibits a dual-database duality: `SalaryRepository` is built on MongoDB + Mongoose, whereas `ExpenseRepository`, `SavingsRepository`, `InsuranceRepository`, and `InvestmentRepository` depend on Prisma and PostgreSQL (`@prisma/client`). Running two ORMs and requiring two active database engines in development and production introduces severe reliability risks, dual connection pool overhead, and unnecessary complexity.
- **Decision:**
  1. **MongoDB + Mongoose is the sole authoritative target database architecture** for Fintrack.
  2. PostgreSQL and Prisma are officially classified as **deprecated legacy artifacts** from an earlier prototype.
  3. In **Phase 6 (Backend Engineering)**, `ExpenseRepository` and `SavingsRepository` will be rewritten to use Mongoose models (`lib/db/models/expense.ts`, `savings-record.ts`), adhering to the production pattern established in `lib/db/repositories/salary.ts`.
  4. Once repository migration is verified, `prisma/`, `lib/db/prisma.ts`, `lib/db/mappers.ts`, and `@prisma/client` will be completely removed from the project.
  5. There will be **zero dual-database operation** in the target production system.
- **Consequences:**
  - *Positive:* Eliminates duplicate connection pooling, halves database infrastructure requirements, and standardizes all database entities around Mongoose schemas and BSON `Decimal128` precision.
  - *Negative:* Requires engineering effort in Phase 6 to rewrite legacy repository methods to Mongoose queries and aggregation pipelines.

---

### ADR-02: Authentication Architecture & Session Persistence Strategy
- **Status:** **APPROVED / FINALIZED** (User Directive Applied — Comprehensive Session Security Policy)
- **Context:**
  Phase 1 (REQ-AUTH-01, REQ-AUTH-02, Section 5.2) mandates secure user authentication, password hashing, route protection, and session management via `HttpOnly`, `SameSite=Lax`, `Secure` cookies. The authentication architecture must guarantee robust security against session hijacking, credential stuffing, replay attacks, session fixation, and unauthorized access, while supporting immediate session revocation.
- **Architectural Decision:**
  1. **Authentication Architecture:**
     - **Short-Lived Signed/Encrypted JWT Access Tokens:** Issued by the authentication layer with an expiration of exactly **15 minutes**.
     - **Secure Cookie Transport:** Tokens are stored exclusively in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies with `Path=/`. Tokens are **never exposed to client-side JavaScript or localStorage**.
     - **Persistence Architecture:** MongoDB + Mongoose is the **sole persistence architecture** for the session registry. PostgreSQL/Prisma are strictly excluded.
     - **MongoDB-Backed Session Registry:** A dedicated Mongoose `Session` collection tracks active sessions (`sessionId`, `userId`, `refreshTokenHash`, `ipAddress`, `userAgent`, `lastActiveAt`, `expiresAt`, `isRevoked`).
     - **Refresh-Token Rotation:** Every token refresh request consumes a single-use refresh token and issues a new 15-minute access token along with a new rotated refresh token.
     - **Token Reuse Detection:** If an already-used or invalid refresh token is submitted, the system flags a potential hijack attempt and immediately revokes the **entire session family** for that user.
  2. **Session Lifetime Policy:**
     - **JWT Access Token Expiry:** 15 minutes.
     - **Session Inactivity Timeout:** 30 minutes (tracked via `lastActiveAt` update during refresh cycles or active verification).
     - **Maximum Session Lifetime:** 7 days (absolute ceiling; sessions terminate unconditionally after 7 days from creation regardless of ongoing activity).
     - **Persistent Sessions Disabled:** Indefinite sessions and persistent "Remember Me" flags are disabled by default.
     - **Mandatory Reauthentication:** Full reauthentication with email/password is strictly required upon session expiry or revocation.
  3. **Session Revocation Invariants:**
     - **Immediate User Logout:** Instantly marks the active session as revoked (`isRevoked: true` or document deletion) in MongoDB and clears the authentication cookies on the client (`Max-Age=0`).
     - **Security-Triggered Revocation:** Changing passwords, resetting credentials, or account recovery immediately invalidates and revokes **all active sessions** across all devices for that user account.
     - **Granular Session Revocation:** Users have the capability in Settings to view active device sessions and revoke individual sessions on demand.
     - **Strict Request Rejection:** Any incoming request presenting an expired, missing, revoked, or non-existent session is rejected immediately with an HTTP 401 Unauthorized or redirect to `/login`.
  4. **Route Protection & Brute-Force Prevention:**
     - **Route Protection Invariants:** Unauthenticated access attempts to protected application routes (`/(app)/*` including `/dashboard`, `/salary`, `/budget`, `/expenses`, `/savings`, `/settings`) are intercepted at Next.js Middleware and redirected to `/login?redirect=<target>`.
     - **Non-Destructive Redirection:** Repeated unauthenticated requests redirect cleanly without prematurely expiring or mutating valid concurrent sessions.
     - **Rate Limiting:** Authentication endpoints (`/api/auth/*`, login, registration) enforce strict rate limiting to prevent brute-force attacks.
     - **Account Lockout Policy:** The account is locked after **5 consecutive failed login attempts** for a duration of **15 minutes**.
     - **Ambiguous Error Messaging:** Failed login attempts return generic, ambiguous error responses ("Invalid email or password") to prevent email/user enumeration.
  5. **Cookie Security Policy:**
     - `HttpOnly: true` (strictly inaccessible to `document.cookie` or XSS vectors).
     - `Secure: true` in production (enforced over HTTPS).
     - `SameSite: "lax"` (mitigates CSRF on cross-site requests while supporting standard navigation).
     - `Path: "/"`
     - Anti-CSRF protection enforced on all state-changing mutations and Server Actions.
     - Cookie Clearing: Explicitly cleared with `Max-Age=0` upon logout or session revocation.
- **Consequences:**
  - *Positive:* Provides enterprise-grade financial security with instant session revocation capability, zero client-side token exposure, robust defense against replay/hijacking via refresh token rotation, and strict account lockout.
  - *Negative:* Requires managing a MongoDB `Session` collection and implementing refresh-token rotation in Phase 8 (Authentication Implementation).

---

### ADR-03: Zero-Based Budget Document Modeling Strategy
- **Status:** **APPROVED / FINALIZED** (Confirmed by Phase 1 REQ-BUD-01/02 & Phase 2 Section 11)
- **Context:**
  Zero-Based Budgeting (ZBB) is a foundational MVP requirement where the user allocates planned currency envelopes against the Unallocated Budget Pool (`Recorded Salary - Planned Allocations = 0`) for an authoritative Financial Period `(userId, periodYear, periodMonth)`. A schema strategy must be chosen for Phase 5 Data Modeling.
- **Decision:**
  1. **Single Document per Financial Period (Embedded Envelopes):** The `Budget` collection will store exactly **one document per user per Financial Period**:
     ```typescript
     interface BudgetDocument {
       userId: string;
       periodYear: number;
       periodMonth: number;
       totalAllocated: Types.Decimal128;
       envelopes: Array<{
         categoryId: Types.ObjectId;
         plannedAmount: Types.Decimal128;
       }>;
       createdAt: Date;
       updatedAt: Date;
     }
     ```
  2. Compound unique index on `(userId, periodYear, periodMonth)`.
- **Consequences:**
  - *Positive:* Guarantees atomic updates of the entire Zero-Based Budget allocation plan; allows instant evaluation of the ZBB Equalizer (`Salary - TotalPlanned = 0`) in a single indexed read (<30ms); eliminates multi-document MongoDB transactions for monthly budget saves.
  - *Negative:* Array size is bounded by the 14 pre-seeded categories, which is negligible and optimal for document embedding.

---

### ADR-04: Runtime Validation & Input Sanitization Strategy
- **Status:** **APPROVED / FINALIZED** (User Directive Applied — Zod Schema Validation Standard)
- **Context:**
  Server-side validation must reject invalid monetary inputs (> 90 trillion, < 0, > 2 decimals), unparseable dates, invalid periods, and non-whitelisted category IDs before hitting the database layer.
- **Decision:**
  1. **Zod Approved as Unified Validation Standard:** Zod is formally approved as the single runtime schema validation engine for all Server Actions and Data Access Layer repositories.
  2. **Deferred Installation to Phase 6:** In strict accordance with workflow constraints, `npm install zod` will take place in **Phase 6 (Backend Engineering)**. No packages are installed during Phase 4.
  3. **Validation Architecture:** Zod schemas will reside in `lib/validations/` (e.g., `salary.schema.ts`, `expense.schema.ts`, `budget.schema.ts`) and enforce:
     - Strict positive numeric bounds, max currency limits ($\le 90,000,000,000,000$), and $\le 2$ decimal place precision.
     - ISO 8601 date parsing and canonical Financial Period `(year, month)` boundaries.
     - Category ID whitelisting against pre-seeded system categories.
- **Consequences:**
  - *Positive:* Provides automatic TypeScript type inference, standard error formatting, and eliminates repetitive custom validation code.
  - *Negative:* Package installation and schema authoring will be executed in Phase 6.

---

### ADR-05: Domain Calculation Kernel Scoping & Post-MVP Isolation
- **Status:** **APPROVED / FINALIZED** (Confirmed by Phase 1 FBR-16 & Phase 2 Section 1.2)
- **Context:**
  The current domain calculation function in `lib/calculations/financial.ts` computes `remainingIncome` by factoring in Post-MVP modules (investments, loans, and insurance) alongside actual expenses and savings.
- **Decision:**
  1. The **MVP Calculation Kernel** is strictly scoped to:
     $$\text{Recorded Salary Remaining (Estimate)} = \text{Recorded Salary} - \text{Actual Expenses} - \text{Actual Savings}$$
  2. Stored salary records are never modified, decremented, or gated by verification states.
  3. When `Actual Expenses + Actual Savings > Recorded Salary`:
     - The signed value is preserved internally for calculation precision;
     - The primary user-facing Remaining KPI renders as **`PKR 0`**;
     - An explicit visual warning banner exposes the exact excess outflow amount.
  4. Post-MVP balance sheet functions (`calculateTotalInvestments`, `calculateTotalInsurance`, `calculateDebtToIncomeRatio`) will be segregated into a dedicated Post-MVP utility module so they do not contaminate the core MVP calculation kernel.
- **Consequences:**
  - *Positive:* Directly aligns the calculation engine with the Phase 1/2 domain baseline; prevents mathematical drift or NaN errors when Post-MVP items are null/empty.

---

### ADR-06: Clean Layer Boundaries, Server Actions & DTO Contracts
- **Status:** **APPROVED / FINALIZED** (Confirmed by Phase 1 Section 5.6 & Phase 2 Section 7)
- **Context:**
  Clear architectural boundaries are required between Next.js App Router Server Components, Server Actions, Domain Calculations, and Mongoose persistence.
- **Decision:**
  1. **Server Actions as Mutation Boundaries:** All mutations (creating/editing salary, expenses, savings, budget) will be executed via Next.js Server Actions residing in `lib/actions/*`. Server Actions authenticate the session, validate inputs, and invoke DAL repositories.
  2. **Data Transfer Object (DTO) Cleanliness:** Repositories must return pure JavaScript/TypeScript domain DTOs (`types/financial.ts`). Mongoose documents (`_id`, `__v`, `Decimal128`) are strictly converted in `lib/db/mongo-mappers.ts` before leaving the Data Access Layer.
  3. **Domain Calculation Purity:** The calculation engine (`lib/calculations/financial.ts`) remains 100% pure and deterministic, importing zero database models and zero React hooks.
  4. **Strict Multi-Tenant Scoping:** The authenticated `userId` must be derived strictly from the server session and injected into repository calls. Repositories must enforce `{ userId }` on every query and mutation. Cross-tenant access must throw ambiguous `RecordNotFoundError` (HTTP 404) to prevent resource enumeration.

---

## 7. Component Boundaries & Communication Contracts

```
+---------------------------------------------------------------------------------------------------------+
|                                    COMPONENT COMMUNICATION MATRIX                                       |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Source Tier              | Target Tier              | Protocol / Mechanism  | Contract / Payload        |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Server Component (SSR)   | Data Access Layer (DAL)  | Direct Async Function | Injects userId; receives  |
|                          |                          | Call (Server-Side)    | clean Domain DTOs         |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Client Component (UI)    | Server Action            | RPC / Form Action     | FormData or JSON input;   |
|                          |                          | POST Request          | receives ActionResponse   |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Server Action            | Data Access Layer (DAL)  | Direct Async Call     | Validated input contract  |
|                          |                          | with Session userId   | + tenant scope            |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Presentation / SSR       | Domain Engine            | Pure Function Call    | Raw numbers/records in;   |
|                          |                          | (In-Memory)           | calculated snapshot out   |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Data Access Layer (DAL)  | Persistence (Mongoose)   | Mongoose Model Query  | Scoped filter query;      |
|                          |                          | with Decimal128 BSON  | receives Mongoose doc     |
+--------------------------+--------------------------+-----------------------+---------------------------+
| Persistence (Mongoose)   | MongoDB Database         | Wire Protocol via URI | BSON documents in indexed |
|                          |                          | Singleton Pool        | collections (<30ms)       |
+--------------------------+--------------------------+-----------------------+---------------------------+
```

---

## 8. Step 4.2 Summary & Status

### PHASE 4 STEP 4.2 STATUS: COMPLETE (All ADRs & Security Policies Formally Approved)

All 6 Architectural Decision Records (ADR-01 through ADR-06) have been formally approved:
1. **ADR-01:** MongoDB + Mongoose confirmed as the sole target database architecture; Prisma/PostgreSQL designated as legacy artifacts scheduled for complete deletion in Phase 6.
2. **ADR-02:** JWT-based authentication with MongoDB-backed session registry (`Session` collection), short-lived access tokens (15m) in HttpOnly cookies, 30m inactivity timeout, 7-day max lifetime, refresh token rotation with reuse detection, account lockout (5 attempts / 15 min), and immediate multi-device revocation support.
3. **ADR-03:** Zero-Based Budget single-document embedded envelopes schema design confirmed for Phase 5.
4. **ADR-04:** Zod runtime validation standard approved; installation (`npm install zod`) and schema authoring deferred to Phase 6.
5. **ADR-05:** MVP calculation kernel strictly scoped to `Recorded Salary - Actual Expenses - Actual Savings`; Post-MVP balance sheet functions isolated.
6. **ADR-06:** 4-tier clean architecture, typed Server Actions mutation boundaries, pure domain DTOs, and strict multi-tenant scoping invariants finalized.

---

## 9. Step 4.3: Technology Stack Freeze & Handover

### 9.1 Canonical Technology Stack Freeze Manifest

The following technology stack and architectural standards are formally frozen for the Fintrack MVP. No unapproved technologies, external libraries, or architectural modifications may be introduced.

```
+---------------------------------------------------------------------------------------------------------+
|                                    FROZEN TECHNOLOGY STACK MANIFEST                                     |
+--------------------------+-----------------------+------------------------+-----------------------------+
| Layer / Subsystem        | Approved Technology   | Frozen Version / Spec  | Architectural Role          |
+--------------------------+-----------------------+------------------------+-----------------------------+
| Framework                | Next.js App Router    | 16.4.1                 | SSR, layouts, routing, RPC  |
| UI Engine                | React                 | 19.3.0                 | Server & Client Components  |
| Programming Language     | TypeScript            | 5.x ("strict": true)   | End-to-end type safety      |
| Styling Framework        | Tailwind CSS          | 4.x                    | Utility styling, CSS tokens |
| Database Engine          | MongoDB               | Wire Protocol          | Sole persistence engine     |
| Data Modeling (ODM)      | Mongoose              | 9.11.2                 | Schema, validation, indexes |
| Authentication           | JWT + Session Registry| Auth.js / Custom JWT   | 15m JWT + Mongo Session reg |
| Session Transport        | Secure Cookies        | HttpOnly, SameSite=Lax | Path=/, Secure in production|
| Runtime Validation       | Zod                   | Deferred to Phase 6    | Server Actions & DAL schemas|
| Mutation Interface       | Next.js Server Actions| Typed async RPCs       | lib/actions/*               |
| Data Access Layer        | Mongoose Repositories | Custom DAL Pattern     | lib/db/repositories/*       |
| Domain Calculation Core  | Pure TypeScript Engine| Deterministic math     | lib/calculations/*          |
| Precision Arithmetic     | Integer Minor Units   | Exact cents / paisas   | Zero floating-point drift   |
+--------------------------+-----------------------+------------------------+-----------------------------+
```

### 9.2 Deprecated Legacy Components Decommissioning Plan

```
+---------------------------------------------------------------------------------------------------------+
|                                  DEPRECATED LEGACY INVENTORY (PHASE 6 REMOVAL)                          |
+--------------------------+-----------------------+------------------------------------------------------+
| Legacy Component         | Current Location      | Decommissioning Plan (Phase 6)                       |
+--------------------------+-----------------------+------------------------------------------------------+
| Prisma Client & Engine   | @prisma/client 6.19.3 | Uninstall package from dependencies in Phase 6       |
| Prisma CLI               | prisma 6.19.3         | Uninstall package from devDependencies in Phase 6    |
| Prisma Schema Directory  | prisma/schema.prisma  | Delete directory once Mongoose schemas are verified  |
| Prisma Client Singleton  | lib/db/prisma.ts      | Delete file after repository migrations              |
| Prisma Domain Mappers    | lib/db/mappers.ts     | Delete file after replacing with mongo-mappers.ts    |
| Prisma ExpenseRepository | lib/db/repositories/  | Rewrite to Mongoose model in Phase 6                 |
| Prisma SavingsRepository | lib/db/repositories/  | Rewrite to Mongoose model in Phase 6                 |
| Prisma Legacy Repos      | Insurance, Investment | Isolate or decommission with Post-MVP boundary       |
+--------------------------+-----------------------+------------------------------------------------------+
```
*Zero dual-database operation is permitted in production. Prisma and PostgreSQL are strictly transitional and will be eliminated in Phase 6.*

### 9.3 Downstream Phase Handover & Scope Boundaries

To preserve strict sequential separation of concerns, implementation work is explicitly partitioned across subsequent phases:

1. **Phase 5 Handover Scope (Database Schema & Data Modeling):**
   - Author formal Mongoose schema specifications and TypeScript interfaces:
     - `User` (credentials, profile, status)
     - `Session` (sessionId, userId, refreshTokenHash, ipAddress, userAgent, lastActiveAt, expiresAt, isRevoked)
     - `SalaryRecord` (userId, amount BSON Decimal128, currency, payPeriodYear, payPeriodMonth, paymentDate, salaryType)
     - `Budget` (userId, periodYear, periodMonth, totalAllocated, embedded envelopes array)
     - `Expense` (userId, amount BSON Decimal128, categoryId, date, description, expenseType)
     - `SavingsRecord` (userId, amount BSON Decimal128, categoryId, date, description)
     - `Category` (slug, name, type, defaultExpenseType, isSystem)
   - Define exact MongoDB indexing specifications (compound unique on `[userId, periodYear, periodMonth]`, TTL indexes, single-field indexes).
   - Document BSON `Decimal128` data modeling conventions and schema validation hooks.
   - *Constraint:* Documentation and schema specifications only; do not migrate application code or repositories.

2. **Phase 6 Handover Scope (Backend Engineering & DAL Modernization):**
   - Install `zod` (`npm install zod`) and define runtime validation schemas in `lib/validations/*`.
   - Rewrite `ExpenseRepository` and `SavingsRepository` to target Mongoose models using BSON `Decimal128` mapping.
   - Implement `BudgetRepository` targeting the single-document Zero-Based Budget schema.
   - Completely delete `prisma/`, `lib/db/prisma.ts`, `lib/db/mappers.ts`, and uninstall `@prisma/client`.
   - Author typed Next.js Server Actions in `lib/actions/*` for salary, budget, expense, and savings mutations with multi-tenant session isolation.

3. **Phase 7–8 Handover Scope (Frontend & Authentication):**
   - Phase 7: Implement responsive UI screens conforming to Phase 3 design specifications.
   - Phase 8: Implement authentication flow, session registry Mongoose adapter, refresh token rotation, and route protection middleware.

---

## 10. Phase 4 Verification & Sign-off

### PHASE 4 STATUS: COMPLETE (Technical Architecture & Stack Fully Approved)

**Phase 4 Deliverables Verification:**
1. [x] **Step 4.1 Completed:** Full audit of existing repository state, technology inventory, and 4-tier layer boundary definitions documented with Mermaid architecture diagram.
2. [x] **Step 4.2 Completed:** All 6 Architectural Decision Records (ADR-01 through ADR-06) formally approved, including comprehensive session security policy, brute-force lockout, and immediate revocation mechanisms.
3. [x] **Step 4.3 Completed:** Technology stack freeze manifest codified; legacy PostgreSQL/Prisma decommissioning plan finalized; Phase 5 & 6 downstream implementation boundaries cleanly delineated.
4. [x] **Zero Code Mutations:** Verified that no application code, models, repositories, or package dependencies were altered during Phase 4.
5. [x] **Verification Passing:** Verified that all 80+ domain calculation and mapping test assertions pass with 0 failures (`npm run verify`).

---

## 11. Recommended Next Action

Phase 4 is formally signed off and complete. Proceed sequentially to **Phase 5 — Database Schema & Data Modeling** to establish the Mongoose schemas, compound indexes, and BSON precision standards. Do NOT begin application coding or package installations.


