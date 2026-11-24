# FINTRACK — PHASE 2: INFORMATION ARCHITECTURE & USER FLOWS

**Project:** Fintrack (Personal Salary & Wealth Management Web Application)  
**Engineering & Product Council:** Senior Product Engineer, Software Architect, UI/UX Designer, Business Analyst, Database Architect, QA Engineer, Security Engineer  
**Phase:** Phase 2 — Information Architecture & User Flows  
**Status:** **PHASE 2 STATUS: COMPLETE** (Approved Baseline — Financial Period Model Aligned with Phase 1 v2.0.0)  
**Document Version:** 2.0.0 (Canonical Baseline — Phase 2 Complete)  
**Date:** October 2026  

---

## 1. Executive Summary & Canonical Baseline Alignment

Phase 2 translates the functional requirements, foundational domain boundaries, and confirmed engineering decisions established in the canonical **Phase 1: Project Discovery & Requirements Specification (Version 2.0.0)** into a comprehensive, verified **Information Architecture (IA)** and **User Flows** specification.

This document serves as the authoritative architectural blueprint for all page routes, navigation hierarchies, user mental models, screen-level state contracts, and transactional journeys across the application.

### 1.1 The Core Product Flow
Fintrack organizes the personal financial planning lifecycle around an unambiguous, sequential core flow:

$$\text{Select Financial Period} \longrightarrow \text{Record Salary} \longrightarrow \text{Manage Expenses / Savings} \longrightarrow \text{Review Period}$$

#### Concrete Example:
1. **Select Financial Period:** The user explicitly selects a calendar month: **October 2026**.
2. **Record Salary:** The user enters the primary net salary for October 2026 (e.g., `PKR 300,000`).
3. **Period Activated:** Storing the salary activates the October 2026 Financial Period. Once activated:
   - Expenses can be added to October 2026;
   - Savings can be added to October 2026;
   - Zero-Based Budget envelopes can be planned for October 2026;
   - October 2026 can be reviewed in real time or revisited at any future date;
   - October 2026 can be edited independently without altering any other period.
4. **Review Period:** The user inspects the monthly executive summary, comparing actual outflows against recorded salary and planned envelopes.

### 1.2 Grounded Architectural Principles
Following the approved Phase 1 canonical baseline:
1. **Financial Period as the Authoritative Monthly Boundary:** The core monthly organizing boundary is the **Financial Period**, representing one user-selected calendar month (e.g., *October 2026*, *November 2026*). The user explicitly selects the calendar month when recording salary, which activates that period. The application associates all monthly financial records with that explicitly selected Financial Period and **never silently guesses or infers the period from transaction dates, entry timestamps, or payment dates**.
2. **Sequential Monthly Record Gating (Salary Prerequisite):** To prevent accounting drift and eliminate ambiguous states in normal user workflows, the application strictly enforces:
   $$\text{Financial Period} \longrightarrow \text{Recorded Salary} \longrightarrow \text{Expenses / Savings}$$
   A user must select a calendar month and record its primary salary to activate the period before monthly expenses or savings contributions can be entered. The normal UI makes it impossible to add monthly expenses or savings before the selected period has recorded salary, guiding the user to record salary first.
3. **Monthly Independence & Isolated Historical Revision:** Every Financial Period is an isolated monthly record. Modifying records in October 2026 never mutates November 2026. Users can return to any historical Financial Period to edit records; updating an older period recalculates that period's snapshot and cross-period historical aggregates from raw records, leaving other periods completely untouched.
4. **Zero-Based Budgeting (ZBB) First-Class Integration:** The IA establishes `/budget` as a primary navigation destination immediately following `/salary`. Planned allocations are forward-looking spending intentions partitioned against the **Unallocated Budget Pool** (`Recorded Salary - Planned Allocations = 0`), strictly decoupled from actual spending and actual savings.
5. **MVP Calculation Kernel & Excess Outflow Presentation:** The MVP calculation kernel is strictly scoped to:
   $$\text{Recorded Salary Remaining (Estimate)} = \text{Recorded Salary} - \text{Actual Expenses} - \text{Actual Savings}$$
   When cumulative actual outflows exceed recorded salary, internal math preserves the signed calculation for arithmetic accuracy, but the primary user-facing remaining estimate displays **`PKR 0`** alongside an explicit warning banner: *"Your recorded expenses and savings exceed this period's recorded salary by [Currency] [Amount]"*. Balance sheet modules (Loans, Insurance, Investments) remain Post-MVP and are excluded from the kernel.
6. **Dual-Responsibility Dashboard Architecture:** The dashboard maintains a strict conceptual separation between:
   - **Selected Financial Period Summary:** Metrics strictly belonging to the currently selected calendar month (e.g., `Financial Period: October 2026`).
   - **Historical / Aggregate Analysis:** Multi-period aggregate analysis across predefined reporting ranges (**Last 3 Months, Last 6 Months, Last 12 Months / 1 Year, All Time**).
7. **Strict Terminology Discipline:** The IA and UI flows strictly adhere to manual personal-finance recording concepts (Recorded Salary, Financial Period, Unallocated Budget Pool, Recorded Salary Remaining Estimate). All banking and liquidity terms ("Bank Balance", "Cash Pool", "Verified Cash", "Salary Received", "Guaranteed Available to Spend") are strictly prohibited.
8. **Multi-Tenant Route Isolation:** All personal finance operations reside inside the `(app)` route group, strictly guarded by server-side authorization and tenant isolation scoped by `userId`.

---

## 2. Financial Period Navigation Model

The Information Architecture provides an unambiguous, persistent mechanism for the user to identify, select, and switch the currently selected Financial Period.

### 2.1 The Conceptual Selector: `Financial Period [ October 2026 ▼ ]`
The Financial Period selector is anchored in the persistent top header of the application shell. It acts as the global contextual anchor for all monthly pages (`/dashboard`, `/salary`, `/budget`, `/expenses`, `/savings`).

```
+---------------------------------------------------------------------------------------+
| [=] Fintrack  /  Dashboard        Financial Period: [ October 2026  v ]    (User: Zain) |
+---------------------------------------------------------------------------------------+
```

### 2.2 Core Operational Capabilities of the Navigation Model
1. **Identify the Active Month:** The header prominently displays the user's active Financial Period (e.g., `Financial Period: October 2026`). Every KPI card, category progress bar, transaction table, and budget envelope on the screen belongs strictly to this month.
2. **Select an Existing Financial Period:** Clicking the selector opens a dropdown menu displaying all previously activated Financial Periods, sorted chronologically descending (e.g., *October 2026, September 2026, August 2026*). Selecting a period instantaneously updates the application view context. Switching periods is a read-only navigation event that never mutates stored records.
3. **Create a New Financial Period:** The selector dropdown provides a primary creation option: `[ + Activate New Period ]`. Selecting this option launches the monthly activation flow:
   - The user selects an unactivated calendar month (e.g., *November 2026*);
   - The user records the primary salary for that month;
   - Upon saving, the period becomes active and is set as the active viewing context.
4. **Return to Historical Financial Periods:** The user can navigate back to any past period at any time. When viewing a historical period:
   - The header displays an explicit historical context indicator (e.g., `Historical Period: September 2026`);
   - All summaries, expense ledgers, savings contributions, and budget comparisons reflect September 2026 data.
5. **Edit Historical Period Information:** The user can edit or delete historical salary, expenses, or savings contributions belonging to that past month. Upon saving an edit:
   - That specific historical period's summary and remaining estimate update immediately;
   - Historical aggregate reports (Last 3M, 6M, 12M, All Time) recompute from raw records;
   - Other Financial Periods (e.g., October 2026) remain 100% independent and unaffected.

---

## 3. Financial Period Creation Flow (Step-by-Step)

To enforce financial discipline and prevent orphan records, the primary monthly workflow follows a strict 5-step sequence:

```mermaid
flowchart LR
    Step1["Step 1: Choose Calendar Month (e.g., October 2026)"] --> Step2["Step 2: Record Primary Salary"]
    Step2 --> Step3["Step 3: Period Becomes Active / Available"]
    Step3 --> Step4["Step 4: Manage Expenses & Savings"]
    Step4 --> Step5["Step 5: Review Monthly Financial Summary"]
```

### Detailed Step Breakdown:
- **Step 1 — Choose Calendar Month:** The user explicitly selects a month and year (e.g., *October 2026*). The application never infers or guesses the month from payment dates or the device clock.
- **Step 2 — Record Primary Salary:** The user enters the primary net salary amount (e.g., `PKR 300,000`), optional income source (e.g., "Main Employer"), and payment date (used strictly for chronological sorting, not period attribution).
  - *No Verification Complexity:* There are no "Pending salary", "Received salary", "Salary verification", or "Bank confirmation" states. Fintrack is a manual ledger; saving the value records it directly.
- **Step 3 — Period Becomes Active / Available:** Storing the primary salary creates and activates the Financial Period. The selector updates to this month, establishing the active context.
- **Step 4 — Add Expenses & Savings:** With an active period established, the user can now:
  - Plan forward-looking category allocations in `/budget`;
  - Log actual out-of-pocket spending in `/expenses`;
  - Record goal contributions in `/savings`.
  - *Strict Gating:* In the normal application experience, it is impossible to add monthly expenses or savings before the selected period has recorded salary.
- **Step 5 — Review Monthly Financial Summary:** The user reviews the period summary on `/dashboard`: Recorded Salary, Total Actual Expenses, Total Actual Savings, and Recorded Salary Remaining (Estimate).

---

## 4. Application Information Architecture & Global Sitemap

The application route hierarchy is organized into two primary route groups:
1. **Public / Authentication Routes (`(auth)`):** Accessible without session credentials; redirects authenticated sessions to `/dashboard`.
2. **Protected Workspace Routes (`(app)`):** Wrapped by the persistent responsive application shell; requires active session authentication and enforces tenant isolation.

```
FINTRACK ROOT (/)
 │
 ├── [PUBLIC / AUTHENTICATION: /(auth)]
 │     ├── /login                        ── Email & Password Authentication
 │     ├── /register                     ── New User Account Registration
 │     └── /onboarding                   ── Financial Profile Setup (Base Currency: PKR Default)
 │
 └── [PROTECTED APP SHELL: /(app)]
       │
       ├── [CORE FINANCIAL PERIOD WORKFLOW — MVP Core]
       │     ├── /dashboard              ── Selected Period Summary & Historical Aggregates
       │     ├── /salary                 ── Financial Period Activation & Salary Ledger
       │     ├── /budget                 ── Zero-Based Allocation & Unallocated Budget Pool
       │     ├── /expenses               ── Fixed vs. Variable Expenditure Ledger (Gated by Period Salary)
       │     └── /savings                ── Savings Goals & Dedicated Emergency Reserve (Gated by Period Salary)
       │
       ├── [ANALYSIS & CONFIGURATION]
       │     ├── /reports                ── Cross-Period Historical Aggregates (3M / 6M / 12M / All Time)
       │     └── /settings               ── Profile, Base Currency & Preferences
       │
       └── [BALANCE SHEET COMMITMENTS — Post-MVP Deferred]
             ├── /loans                  ── Debt Obligations & EMI Tracking (Post-MVP)
             ├── /insurance              ── Protection Policies & Premium Schedules (Post-MVP)
             └── /investments            ── Capital Deployed & Asset Registry (Post-MVP)
```

---

## 5. Comprehensive Route Inventory

| Route Path | Layout Group | Access Level | Scope | Screen Title & Purpose | Financial Period Context & Gating Invariant |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Root | Public | MVP | Root Gateway | Evaluates session: redirects authenticated users to `/dashboard`, unauthenticated to `/login`. |
| `/login` | `(auth)` | Public (Guest) | MVP | Sign In | Authenticates user with email and password via Auth.js. |
| `/register` | `(auth)` | Public (Guest) | MVP | Sign Up | Registers new user account; redirects to `/onboarding`. |
| `/onboarding`| `(auth)` | Authenticated | MVP | Profile Initialization | Mandatory base currency selection (PKR default); optional non-blocking targets for income and emergency fund horizon (default: 6 months). |
| `/dashboard` | `(app)` | Authenticated | MVP | Executive Dashboard | **Dual-Responsibility:** <br>1. *Selected Financial Period Summary:* Shows Recorded Salary, Actual Expenses (Fixed/Variable), Actual Savings, and Recorded Salary Remaining (Estimate) for selected month. <br>2. *Historical Aggregate Analysis:* Standardized reporting ranges (Last 3M, 6M, 12M, All Time). |
| `/salary` | `(app)` | Authenticated | MVP | Salary & Period Activation | Select calendar month to activate Financial Period; record primary monthly salary; view historical period salary ledger. |
| `/budget` | `(app)` | Authenticated | MVP | Zero-Based Budget | Plan category envelopes scoped to selected Financial Period; balance against Unallocated Budget Pool (`Recorded Salary - Planned Allocations = 0`). |
| `/expenses` | `(app)` | Authenticated | MVP | Expense Tracker | Paginated expense ledger for selected Financial Period; fixed/variable tagging; 14 categories. **Gated:** Normal UI blocks expense creation if selected month lacks recorded salary. |
| `/savings` | `(app)` | Authenticated | MVP | Savings & Reserves | Emergency fund runway counter, goal progress, and contribution logging. **Gated:** Normal UI blocks contributions if selected month lacks recorded salary. Contributions are strictly non-expense accounting. |
| `/reports` | `(app)` | Authenticated | MVP (Core) / Post-MVP (Visuals) | Historical Reports | **Core MVP:** Multi-period aggregates across Last 3M, Last 6M, Last 12M, All Time (Totals, Averages, Aggregate Savings Rate). <br>**Post-MVP:** Interactive trendline charts, category shift analysis, and CSV export. |
| `/settings` | `(app)` | Authenticated | MVP | User Preferences | Profile information, base currency updates, target cushion settings, and sign-out action. |
| `/loans` | `(app)` | Authenticated | Post-MVP | Loans & Liabilities | Track loan obligations, interest breakdown, and EMI burden. Staged behind Post-MVP badge/flag. |
| `/insurance` | `(app)` | Authenticated | Post-MVP | Insurance Registry | Policy registry and annual premium schedule tracking. Staged behind Post-MVP badge/flag. |
| `/investments`| `(app)` | Authenticated | Post-MVP | Investment Portfolio | Capital deployed and investment asset tracking. Staged behind Post-MVP badge/flag. |

---

## 6. Navigation Hierarchy & Shell Architecture

The persistent layout structures navigation into three cohesive regions:

### 6.1 Sidebar Navigation (Desktop Fixed, Mobile Drawer)
```
[ BRAND HEADER ]
  ├── Fintrack Logo & Wordmark ("Salary & Wealth")
  └── Mobile Drawer Dismiss Button (Mobile viewports < 768px)

[ GROUP 1: MONTHLY CASH FLOW & BUDGETING (MVP Core) ]
  ├── Dashboard       (Icon: LayoutDashboard, href: /dashboard)
  ├── Salary          (Icon: Wallet,          href: /salary)
  ├── Budget          (Icon: Calculator,      href: /budget)
  ├── Expenses        (Icon: Receipt,         href: /expenses)
  └── Savings         (Icon: PiggyBank,       href: /savings)

[ GROUP 2: ANALYSIS & CONFIGURATION ]
  ├── Reports         (Icon: BarChart3,       href: /reports)   [Core Aggregates: MVP / Charts: Post-MVP]
  └── Settings        (Icon: Settings,        href: /settings)  [MVP]

[ GROUP 3: BALANCE SHEET COMMITMENTS (Post-MVP Staged) ]
  ├── Loans           (Icon: CreditCard,      href: /loans)        [Badge: "Later"]
  ├── Insurance       (Icon: ShieldCheck,     href: /insurance)    [Badge: "Later"]
  └── Investments     (Icon: TrendingUp,      href: /investments)  [Badge: "Later"]

[ USER FOOTER ]
  ├── User Avatar & Initials
  ├── User Display Name
  └── Base Currency Badge ("PKR · Personal Plan")
```

### 6.2 Top Sticky Header Context
- **Left:** Mobile drawer toggle button (visible on screens `< 768px`); hierarchical breadcrumb path (`Module / Active Screen`).
- **Right:**
  - **The Authoritative Financial Period Selector:**
    $$\text{Financial Period: } [\text{ October 2026 } \blacktriangledown]$$
  - **User Profile Menu:** Direct link to `/settings` and "Sign Out" action.

---

## 7. Dashboard Information Architecture (Dual-Responsibility)

The Dashboard is designed around two clearly separated conceptual responsibilities:

```
+-------------------------------------------------------------------------------------------------+
| DASHBOARD: Selected Financial Period: October 2026                                              |
|                                                                                                 |
| [ SECTION A: SELECTED FINANCIAL PERIOD SUMMARY (October 2026) ]                                 |
| +---------------------+ +---------------------+ +---------------------+ +---------------------+ |
| | Recorded Salary     | | Total Actual Exp.   | | Total Actual Sav.   | | Recorded Salary     | |
| | PKR 300,000         | | PKR 185,000         | | PKR 60,000          | | Remaining (Est.)    | |
| | (Fixed: 120k/Var:65)| | (Living Burn)       | | (Non-Expense Goal)  | | PKR 55,000          | |
| +---------------------+ +---------------------+ +---------------------+ +---------------------+ |
| [Excess Outflow Banner renders here if Outflows > Salary: PKR 0 display + exact warning]        |
|                                                                                                 |
| Period Ratios: Savings Rate: 20.0%  |  Expense Ratio: 61.7%  |  Fixed Burden: 40.0%             |
+-------------------------------------------------------------------------------------------------+
| [ SECTION B: HISTORICAL / AGGREGATE ANALYSIS ]                                                  |
| Range Selector: [ Last 3 Months ]  [ Last 6 Months ]  [ Last 12 Months / 1 Year ]  [ All Time ] |
|                                                                                                 |
| Core Aggregates:                                                                                |
| - Total Recorded Salary        - Total Actual Expenses        - Total Actual Savings            |
| - Average Monthly Salary       - Average Monthly Expenses     - Average Monthly Savings         |
| - Aggregate Savings Rate: (Total Savings ÷ Total Salary × 100)                                  |
+-------------------------------------------------------------------------------------------------+
```

### 7.1 Responsibility A: Selected Financial Period Summary
1. **Unambiguous Context:** The user immediately sees which calendar month is being viewed (e.g., `Financial Period: October 2026`). All cards and ratios in this section belong strictly to this month.
2. **Core Period Metrics:**
   - **Recorded Salary:** Total primary net salary logged for this month. (Stored salary records are never altered, decremented, or gated by verification states).
   - **Total Actual Expenses:** Cumulative out-of-pocket spending logged in this period, broken down by Fixed vs. Variable.
   - **Total Actual Savings:** Cumulative goal contributions logged in this period; strictly non-expense accounting.
   - **Recorded Salary Remaining (Estimate):** Formula: `Recorded Salary - Actual Expenses - Actual Savings`.
3. **Excess Outflow Presentation Rule:**
   - When `Actual Expenses + Actual Savings > Recorded Salary`:
     - The underlying signed arithmetic value (`Salary - Outflows < 0`) is preserved internally for calculations.
     - The primary user-facing Remaining display renders as **`PKR 0`** (or base currency equivalent) to prevent showing a misleading spendable negative balance.
     - An explicit visual warning banner is rendered: **`Your recorded expenses and savings exceed this period's recorded salary by PKR [Amount].`**
4. **Period Financial Ratios:**
   - Savings Rate (`Actual Savings ÷ Recorded Salary × 100`).
   - Expense Ratio (`Actual Expenses ÷ Recorded Salary × 100`).
   - Fixed Living Cost Overhead (`Fixed Expenses ÷ Recorded Salary × 100`).

### 7.2 Responsibility B: Historical / Aggregate Analysis
1. **Separation from Single-Month Context:** Historical aggregation is explicitly separated from the active monthly cash flow cards so users never confuse a historical reporting window with an active Financial Period.
2. **Supported Standardized Reporting Ranges:**
   - **Last 3 Months**
   - **Last 6 Months**
   - **Last 12 Months / 1 Year**
   - **All Time**
3. **Core Historical Aggregate Metrics:**
   - **Total Recorded Salary:** Sum of all primary salaries across periods within the selected range.
   - **Total Actual Expenses:** Sum of all actual expenses across periods within the selected range.
   - **Total Actual Savings:** Sum of all actual savings contributions across periods within the selected range.
   - **Average Monthly Salary:** $\text{Total Recorded Salary} \div \text{Number of Periods}$.
   - **Average Monthly Expenses:** $\text{Total Actual Expenses} \div \text{Number of Periods}$.
   - **Average Monthly Savings:** $\text{Total Actual Savings} \div \text{Number of Periods}$.
   - **Aggregate Savings Rate:** $\frac{\text{Total Actual Savings}}{\text{Total Recorded Salary}} \times 100$.
4. **No Advanced Charts in MVP:** Detailed trendlines, multi-variable line graphs, and predictive forecasting remain Post-MVP. Phase 2 specifies structured data cards and clean tabular summaries.

---

## 8. Historical Financial Period Behavior & Isolation Architecture

Every Financial Period in Fintrack represents an independent, isolated monthly ledger.

### 8.1 Independence Principles
- **October 2026:** Contains its own Recorded Salary, Actual Expenses, Actual Savings, and Budget Envelopes.
- **November 2026:** Contains its own Recorded Salary, Actual Expenses, Actual Savings, and Budget Envelopes.
- **Modifying October Never Mutates November:** If a user edits an October expense or changes the October salary figure, November's records, calculations, and balances remain 100% unchanged.

### 8.2 Historical Edit Workflow
1. User switches the period selector to a previous month: `Financial Period [ September 2026 ▼ ]`.
2. The UI displays the September 2026 context banner: *"Viewing Historical Financial Period: September 2026"*.
3. User edits a September record (e.g., changes a utility bill amount or adds a forgotten expense).
4. Upon saving:
   - September 2026 total expenses, remaining estimate, and savings rate are recalculated immediately via pure deterministic functions;
   - Cross-period historical aggregates (Last 3M, 6M, 12M, All Time) recompute from raw records;
   - All other periods (August, October, November) remain completely untouched.

---

## 9. Expense Flow & Sequential Record Gating

The Expense flow explicitly requires an active Financial Period with recorded salary.

$$\text{Expenses} \longrightarrow \text{Select / Confirm Financial Period} \longrightarrow \text{Add Expense} \longrightarrow \text{Save}$$

### 9.1 Sequential Record Gating Invariant
- Before opening or submitting the "Log Expense" form, the system checks whether the selected Financial Period has a recorded salary.
- **If No Salary is Recorded:**
  - The normal UI strictly blocks expense entry;
  - The screen displays a clear gating banner: *"No recorded salary found for [Month Year]. Please record salary to activate this period before logging expenses."*
  - The primary action directs the user to `/salary`.
- **If Salary is Recorded:**
  - The user can log expenditures.
  - Required fields: Amount (positive, max 2 decimals), Category (1 of 14 pre-seeded), Classification (`Fixed` vs. `Variable`), Transaction Date (for chronological ordering within the period), Description.
  - Saving the expense associates it strictly with the selected Financial Period.

---

## 10. Savings Flow & Non-Expense Accounting

The Savings flow follows the same sequential gating principle:

$$\text{Savings} \longrightarrow \text{Select / Confirm Financial Period} \longrightarrow \text{Add Savings Contribution} \longrightarrow \text{Save}$$

### 10.1 Key Principles of the Savings Flow
1. **Salary Gating:** Contributions require an active Financial Period with recorded salary. If the month lacks recorded salary, the contribution form is blocked and guides the user to `/salary`.
2. **Strict Non-Expense Accounting:** Contributions into savings goals (e.g., Emergency Reserve, Down Payment) increment the goal balance and increase the period savings rate. **Savings contributions are strictly NOT added to expenses.**
3. **Impact on Remaining Estimate:** Logged savings contributions reduce the period's `Recorded Salary Remaining (Estimate)` alongside actual expenses:
   $$\text{Remaining Estimate} = \text{Recorded Salary} - (\text{Actual Expenses} + \text{Actual Savings})$$
4. **No Double-Counting:** The system maintains complete decoupling between `Planned Savings Envelopes` (in `/budget`), `Savings Goals` (accumulated targets in `/savings`), and `Savings Contributions` (specific cash allocations logged for that period).

---

## 11. Zero-Based Budgeting (ZBB) Flow & Concept Discipline

Phase 2 formalizes `/budget` as a forward-looking planning tool scoped strictly to the selected Financial Period.

$$\text{Select Financial Period} \longrightarrow \text{Review / Define Budget Allocations} \longrightarrow \text{Compare Against Actual Records}$$

### 11.1 Distinct Domain Concepts (No Conflation)
To preserve accounting integrity, the Information Architecture enforces absolute separation among four distinct concepts:

| Concept | Nature | Where Managed | Impact on Stored Salary |
| :--- | :--- | :--- | :--- |
| **Planned Budget Allocation** | Forward-looking spending intention (envelope) | `/budget` | Zero impact. Does not deduct actual money. |
| **Actual Expenses** | Out-of-pocket expenditure transactions | `/expenses` | Consumes envelope limit; reduces Remaining Estimate. |
| **Actual Savings** | Real cash contributions to dedicated goals | `/savings` | Increases goal total; reduces Remaining Estimate. |
| **Recorded Salary Remaining (Estimate)** | Mathematical remainder of salary not yet spent/saved | `/dashboard` | Computed dynamically; never mutates stored salary. |

### 11.2 The Unallocated Budget Pool
- In Zero-Based Budgeting, the planning formula is:
  $$\text{Unallocated Budget Pool} = \text{Recorded Primary Salary} - \text{Total Planned Allocations}$$
- The user's goal during monthly planning is to assign every rupee of recorded salary across planned envelopes until:
  $$\text{Unallocated Budget Pool} = 0 \quad (\text{Income } - \text{ Allocations} = 0)$$
- **Planning vs. Reality:** The Unallocated Budget Pool is strictly a planning state. It does not represent bank cash, liquid account balances, or verified cash.
- **No Budget Rollover in MVP:** Each Financial Period starts with an isolated planning state. Rollover policies (carrying envelope surpluses or deficits across months) are explicitly deferred to later implementation decisions (Phase 5/6).
- **Pre-Seeded Categories:** Budget allocations use the 14 canonical pre-seeded categories (Housing, Utilities, Groceries, Tuition, Healthcare, Transportation, etc.). No custom categories are invented for MVP.

---

## 12. Historical Reporting vs. Selected Period Context

To prevent cognitive confusion, the IA enforces a strict separation between single-period operations and multi-period aggregate reporting:

| Operational Dimension | Selected Financial Period Context | Historical Reporting Range |
| :--- | :--- | :--- |
| **Scope** | Exactly one calendar month (e.g., *October 2026*) | Aggregate window across multiple months (e.g., *Last 6 Months*) |
| **Primary Location** | Header selector, `/dashboard` (Section A), `/salary`, `/budget`, `/expenses`, `/savings` | `/reports` and `/dashboard` (Section B) |
| **Primary Activity** | Daily logging, envelope tracking, monthly reconciliation | Macro performance evaluation, savings rate trends, average burn analysis |
| **Data Mutability** | Active ledger: records can be added, updated, or deleted | Read-only aggregate view computed on demand from raw period records |
| **Ambiguity Prevention** | Clear badge: `Financial Period: [Month Year]` | Explicit range pills: `[Last 3M] [Last 6M] [Last 12M] [All Time]` |

---

## 13. Primary User Journeys (Journeys A through F)

### Journey A — First Monthly Setup
*Goal: New or returning user initializes a calendar month, records salary, and activates the Financial Period.*

```mermaid
flowchart TD
    JA_Start([User Initiates Monthly Setup]) --> JA_SelectMonth["Select Calendar Month e.g., October 2026"]
    JA_SelectMonth --> JA_SalaryForm["Open Primary Salary Entry Form"]
    JA_SalaryForm --> JA_EnterSalary["Enter Net Salary Amount (e.g., PKR 300,000) & Employer"]
    JA_EnterSalary --> JA_Validate{"Amount > 0 and <= 2 Decimals?"}
    JA_Validate -- No --> JA_Error["Show Validation Error"]
    JA_Validate -- Yes --> JA_Save["Persist Primary Salary & Activate Financial Period in MongoDB"]
    JA_Save --> JA_Active["Financial Period: October 2026 is Active"]
    JA_Active --> JA_EnableOutflows["Expenses and Savings Forms are now Unlocked for October 2026"]
    JA_EnableOutflows --> JA_Dashboard["Navigate to Dashboard: October 2026 Context"]
```

1. **Month Selection:** User explicitly selects a calendar month (e.g., *October 2026*).
2. **Salary Recording:** User enters primary net salary (e.g., `PKR 300,000`) and optional source.
3. **Period Activation:** Storing the record creates and activates the October 2026 Financial Period.
4. **Availability:** Expenses, savings, and budgeting are now unlocked for October 2026.
5. **Dashboard Launch:** User lands on `/dashboard` with October 2026 as the active context.

---

### Journey B — Add Expense
*Goal: User logs an out-of-pocket expenditure belonging to the selected Financial Period.*

```mermaid
flowchart TD
    JB_Start([User Incurs Outflow]) --> JB_ClickAdd["Click 'Log Expense' on Dashboard or /expenses"]
    JB_ClickAdd --> JB_CheckGating{"Does Selected Period Have Recorded Salary?"}
    
    JB_CheckGating -- No --> JB_Block["Block Form: Display Gating Notice"]
    JB_Block --> JB_GuideSalary["Prompt: 'Record salary to activate this period before logging expenses'"]
    JB_GuideSalary --> JB_RedirectSalary["Redirect User to /salary"]
    
    JB_CheckGating -- Yes --> JB_OpenForm["Open Log Expense Modal for Selected Period (e.g., October 2026)"]
    JB_OpenForm --> JB_InputDetails["Enter Amount, Transaction Date, Category, Description"]
    JB_InputDetails --> JB_SelectType{"Select Classification"}
    JB_SelectType --> JB_Fixed["Fixed: Rent, Utilities, Tuition"]
    JB_SelectType --> JB_Variable["Variable: Groceries, Dining, Leisure"]
    
    JB_Fixed & JB_Variable --> JB_Validate{"Valid Positive Amount & Category?"}
    JB_Validate -- No --> JB_FormError["Display Validation Error"]
    JB_Validate -- Yes --> JB_Persist["Save Expense under Selected Financial Period in MongoDB"]
    
    JB_Persist --> JB_Recalc["Recalculate Selected Period Actual Expenses"]
    JB_Recalc --> JB_CheckExcess{"Actual Expenses + Actual Savings > Recorded Salary?"}
    
    JB_CheckExcess -- Yes --> JB_ExcessView["Set Display Remaining = PKR 0 and Show Excess Warning Banner"]
    JB_CheckExcess -- No --> JB_StandardView["Recorded Salary Remaining = Salary - Expenses - Savings"]
    
    JB_ExcessView & JB_StandardView --> JB_Refresh["Update Dashboard & Expense Ledger Tables"]
```

1. **Gating Verification:** Normal UI verifies that the selected period has a recorded salary. If not, entry is blocked and user is guided to `/salary`.
2. **Expense Logging:** User inputs amount, transaction date, category (1 of 14), and classification (`Fixed` vs. `Variable`).
3. **Validation & Association:** Server validates input; record is persisted under the selected Financial Period.
4. **Recalculation:** Remaining estimate and category envelope progress recompute. If outflows exceed salary, remaining estimate displays `PKR 0` with an explicit excess warning banner.

---

### Journey C — Add Savings
*Goal: User logs a manual contribution to a savings goal within the selected Financial Period.*

```mermaid
flowchart TD
    JC_Start([User Saves Money]) --> JC_OpenSavings["Navigate to /savings"]
    JC_OpenSavings --> JC_CheckGating{"Does Selected Period Have Recorded Salary?"}
    
    JC_CheckGating -- No --> JC_Block["Block Contribution Form"]
    JC_Block --> JC_GuideSalary["Prompt: 'Record salary to activate this period before logging savings'"]
    JC_GuideSalary --> JC_RedirectSalary["Redirect User to /salary"]
    
    JC_CheckGating -- Yes --> JC_OpenModal["Open 'Record Contribution' Modal (Context: October 2026)"]
    JC_OpenModal --> JC_EnterDetails["Select Target Goal, Enter Contribution Amount, Date, Notes"]
    JC_EnterDetails --> JC_Validate{"Valid Positive Amount?"}
    JC_Validate -- No --> JC_Error["Display Validation Error"]
    JC_Validate -- Yes --> JC_Save["Persist SavingsRecord under Selected Period in MongoDB"]
    
    JC_Save --> JC_NonExpense["Apply Non-Expense Accounting: Do NOT Add to Expenses"]
    JC_NonExpense --> JC_IncrementGoal["Increment Goal Accumulated Balance"]
    JC_IncrementGoal --> JC_DeductRemaining["Decrease Recorded Salary Remaining (Estimate) by Contribution"]
    JC_DeductRemaining --> JC_RecalcRate["Recalculate Monthly Savings Rate: Total Savings ÷ Recorded Salary"]
    JC_RecalcRate --> JC_UpdateView["Refresh Savings Runway & Dashboard"]
```

1. **Gating Check:** System confirms selected period has recorded salary.
2. **Contribution Entry:** User selects target goal (e.g., Emergency Fund), enters amount, date, and notes.
3. **Non-Expense Accounting:** Goal balance increases; monthly savings rate increases; remaining estimate decreases. **Contribution is never added to expenses.**

---

### Journey D — Review Current Period
*Goal: User inspects the monthly executive summary for the currently selected Financial Period.*

```mermaid
flowchart TD
    JD_Start([User Wants Monthly Snapshot]) --> JD_Header["Inspect Top Header: Financial Period: October 2026"]
    JD_Header --> JD_OpenDashboard["Navigate to /dashboard"]
    JD_OpenDashboard --> JD_RenderSummary["Render Selected Period Summary (Section A)"]
    
    JD_RenderSummary --> JD_CardSalary["Recorded Salary: PKR 300,000"]
    JD_RenderSummary --> JD_CardExpenses["Total Actual Expenses: PKR 185,000 (Fixed: 120k / Variable: 65k)"]
    JD_RenderSummary --> JD_CardSavings["Total Actual Savings: PKR 60,000"]
    JD_RenderSummary --> JD_CardRemaining["Recorded Salary Remaining (Estimate): PKR 55,000"]
    
    JD_CardRemaining --> JD_HealthRatios["Review Health Ratios: Savings Rate (20.0%) and Expense Ratio (61.7%)"]
    JD_HealthRatios --> JD_BudgetReview["Review Budget Envelope Progress Bars & Emergency Runway"]
```

1. **Confirm Context:** Header confirms viewing context (e.g., `Financial Period: October 2026`).
2. **Review Metrics:** User reviews Recorded Salary, Total Actual Expenses, Total Actual Savings, and Recorded Salary Remaining (Estimate).
3. **Assess Health:** User reviews savings rate, expense ratio, and category budget burn.

---

### Journey E — Edit Historical Period
*Goal: User navigates back to a past completed month, edits a record, and recalculates that period independently.*

```mermaid
flowchart TD
    JE_Start([User Needs to Edit Past Month]) --> JE_ClickSelector["Click Header Period Selector: Financial Period [ October 2026 ▼ ]"]
    JE_ClickSelector --> JE_SelectPast["Select Past Month: September 2026"]
    JE_SelectPast --> JE_ContextSwitch["Context Switches to September 2026 (Historical View Banner Renders)"]
    
    JE_ContextSwitch --> JE_ChooseRecord{"Select Record to Edit"}
    JE_ChooseRecord -- Edit Salary --> JE_EditSalary["Modify September Primary Salary Amount"]
    JE_ChooseRecord -- Edit Expense --> JE_EditExpense["Modify September Expense Record Amount/Category"]
    JE_ChooseRecord -- Edit Savings --> JE_EditSavings["Modify September Savings Contribution"]
    
    JE_EditSalary & JE_EditExpense & JE_EditSavings --> JE_Validate{"Valid Format & Values?"}
    JE_Validate -- No --> JE_Error["Display Validation Error"]
    JE_Validate -- Yes --> JE_PersistUpdate["Update Record in MongoDB under September 2026"]
    
    JE_PersistUpdate --> JE_IsolatedRecalc["Trigger Deterministic Recalculation for September 2026 ONLY"]
    JE_IsolatedRecalc --> JE_VerifyNeighbors["Verify October 2026 & November 2026 Remain 100% Unchanged"]
    JE_VerifyNeighbors --> JE_RecalcAggregates["Recompute Multi-Period Historical Aggregates from Raw Records"]
    JE_RecalcAggregates --> JE_Finish["September 2026 Snapshot & Historical Reports Updated Successfully"]
```

1. **Select Historical Period:** User chooses *September 2026* from the header dropdown.
2. **Edit Record:** User updates salary, expense, or savings contribution belonging to September 2026.
3. **Isolated Recalculation:** September 2026 summary metrics update immediately.
4. **Neighbor Independence:** October 2026 and November 2026 remain untouched.
5. **Aggregate Sync:** Historical reporting ranges recompute from raw records on request.

---

### Journey F — Historical Analysis
*Goal: User analyzes long-term multi-month financial performance across standardized reporting ranges.*

```mermaid
flowchart TD
    JF_Start([User Evaluates Macro Financial Trends]) --> JF_OpenReports["Navigate to /reports or Dashboard Section B"]
    JF_OpenReports --> JF_SelectRange{"Select Standardized Reporting Range"}
    
    JF_SelectRange --> JF_3M["Last 3 Months"]
    JF_SelectRange --> JF_6M["Last 6 Months"]
    JF_SelectRange --> JF_12M["Last 12 Months / 1 Year"]
    JF_SelectRange --> JF_All["All Time"]
    
    JF_3M & JF_6M & JF_12M & JF_All --> JF_AggregateDB["Execute Scoped Read-Only Aggregation Across Finished Periods"]
    JF_AggregateDB --> JF_ComputeMetrics["Compute Core Historical Aggregates:"]
    
    JF_ComputeMetrics --> JF_M1["Total Recorded Salary, Total Actual Expenses, Total Actual Savings"]
    JF_ComputeMetrics --> JF_M2["Average Monthly Salary, Average Monthly Expenses, Average Monthly Savings"]
    JF_ComputeMetrics --> JF_M3["Aggregate Savings Rate = (Total Savings ÷ Total Salary) × 100"]
    
    JF_M1 & JF_M2 & JF_M3 --> JF_RenderCards["Render Historical Aggregate Cards & Multi-Period Table"]
    JF_RenderCards --> JF_InformPlanning["Use Factual Historical Burn Rates to Inform Future Monthly Envelopes"]
```

1. **Range Selection:** User selects *Last 3 Months, Last 6 Months, Last 12 Months / 1 Year*, or *All Time*.
2. **Multi-Period Aggregation:** The aggregation pipeline computes totals, monthly averages, and aggregate savings rate across the selected window without cross-period leakage.
3. **Strategic Insight:** Historical averages provide factual baseline data to guide future monthly budgeting.

---

## 14. Cross-Period Ambiguity Prevention

To eliminate any possibility of cross-period data leakage or cognitive confusion, the IA enforces strict contextual clarity across all views:

1. **No Silent Date Inference:** The application must never silently infer or reassign a Financial Period based on a transaction date or entry timestamp. The user-selected Financial Period is strictly authoritative.
2. **Explicit Period Labeling on Every Creation Form:**
   - Log Expense Modal: explicitly states `Financial Period: October 2026 (Authoritative)`.
   - Record Contribution Modal: explicitly states `Financial Period: October 2026 (Authoritative)`.
   - Budget Envelope Editor: explicitly states `Planning Envelopes for: October 2026`.
3. **Transaction Dates are Purely Chronological:** Transaction dates within expense entries serve solely to order items chronologically inside that month's ledger. A transaction dated `October 31` logged under `Financial Period: November 2026` belongs to November 2026. The system never overrides user intent.

---

## 15. MVP vs. Post-MVP Scope Boundaries

To prevent premature feature bloat and preserve product velocity, Phase 2 strictly partitions functional boundaries:

### 15.1 Active MVP Information Architecture
- **Financial Period Management:** Calendar month selection, activation, historical switching, and isolated revision.
- **Sequential Monthly Gating:** Mandatory primary salary entry before expenses or savings can be logged.
- **Single Primary Salary per Period:** One primary net salary record per Financial Period.
- **Zero-Based Budgeting:** Envelope planning, Unallocated Budget Pool (`Income - Allocations = 0`), and category progress bars.
- **Expense Tracking:** Fixed vs. Variable binary tagging across 14 pre-seeded categories.
- **Savings Goals & Reserves:** Dedicated emergency fund tracking and goal contribution logging (non-expense accounting).
- **Dual-Responsibility Dashboard:** Selected Period Summary + Cross-Period Historical Aggregates (Last 3M, 6M, 12M, All Time).
- **Settings & Profile:** Base currency selection (PKR default) and profile management.

### 15.2 Staged Post-MVP Modules (Preserved Outside Active Workflows)
The following modules are cataloged in navigation with visual "Later" badges or feature flags, but are strictly excluded from active MVP calculation kernels and workflows:
- **Loans & EMI Tracking (`/loans`):** Debt register, principal/interest amortization, and monthly EMI burden indicator.
- **Insurance Registry (`/insurance`):** Policy portfolio and annual premium burden schedule.
- **Investments Portfolio (`/investments`):** Asset registry (funds, equities, property) and capital deployed tracking.
- **Secondary Income Streams:** Multiple salary streams, bonus logging, and freelance contract entries.
- **Advanced Visualizations & Trends:** Multi-line trend charts, category burn shift simulators, and anomaly alerts.
- **Data Export:** Multi-tab CSV ledger export.

---

## 16. Mandated Terminology Standards

To maintain total consistency with Phase 1 v2.0.0, the following domain terminology standards are strictly enforced across all IA documents, navigation labels, and UI specifications:

| Strictly Preferred Terminology | Strictly Prohibited / Avoided Terminology | Architectural & Domain Rationale |
| :--- | :--- | :--- |
| **Financial Period** | Payday cycle, billing cycle, bank period | User-selected calendar month is the authoritative ledger boundary. |
| **Selected Financial Period** | Active bank cycle, current month | Context is explicit; system never infers month from system clock. |
| **Recorded Salary** | Salary Received, Verified Deposit, Bank Inflow | Manual user entry; system never verifies banking transactions. |
| **Actual Expenses** | Cash Spent, Money Out, Bank Debits | Out-of-pocket ledger entries distinguishing spending from planned caps. |
| **Actual Savings / Goal Contribution** | Savings Deposit, Bank Transfer, Liquid Savings | Manual goal allocations; strictly distinct from unspent cash. |
| **Recorded Salary Remaining (Estimate)** | Bank Balance, Available Cash, Spendable Cash, Guaranteed Available to Spend | Calculated remainder is a mathematical estimate, not verified liquid bank cash. |
| **Unallocated Budget Pool** | Unallocated Cash Pool, Free Cash, Liquid Pool | Forward-looking planning state in Zero-Based Budgeting (`Income - Allocations = 0`). |
| **Historical Financial Periods / Range** | Historical statement, bank history | Isolated monthly records aggregated across reporting ranges. |

---

## 17. Role-Based Access Control (RBAC) & Route Protection Matrix

Fintrack is a private personal finance tool designed for individual ledger owners. System administrators possess infrastructure access only and zero visibility into user ledgers.

| Route Path | Guest (`GUEST`) | Authenticated Ledger Owner (`USER`) | Handling on Invalid / Expired Session |
| :--- | :--- | :--- | :--- |
| `/` | Redirect to `/login` | Redirect to `/dashboard` | Redirect to `/login` |
| `/login` | Allowed (Renders login form) | Redirect to `/dashboard` | Allowed |
| `/register` | Allowed (Renders register form) | Redirect to `/dashboard` | Allowed |
| `/onboarding` | Redirect to `/login` | Allowed | Redirect to `/login` |
| `/dashboard` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/dashboard` |
| `/salary` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/salary` |
| `/budget` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/budget` |
| `/expenses` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/expenses` |
| `/savings` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/savings` |
| `/reports` | Redirect to `/login` | Allowed (Scoped to own `userId`; Core Aggregates MVP) | Redirect to `/login` with `?from=/reports` |
| `/settings` | Redirect to `/login` | Allowed (Scoped to own `userId`) | Redirect to `/login` with `?from=/settings` |
| `/loans` | Redirect to `/login` | Allowed (Post-MVP feature flag / read-only teaser) | Redirect to `/login` |
| `/insurance` | Redirect to `/login` | Allowed (Post-MVP feature flag / read-only teaser) | Redirect to `/login` |
| `/investments`| Redirect to `/login` | Allowed (Post-MVP feature flag / read-only teaser) | Redirect to `/login` |

### Tenant Isolation Invariant:
All queries and mutations strictly derive `userId` from the authenticated session context. Cross-tenant access attempts return an ambiguous `RecordNotFoundError` (HTTP 404).

---

## 18. Information Architecture Risk Assessment & Mitigations

| Risk ID | Risk Description | Architectural Mitigation in Phase 2 | Status |
| :--- | :--- | :--- | :--- |
| **IA-RSK-01** | **Conflation of Budget Envelopes with Actual Outflows:** Users assume setting a planned allocation deducts money from salary. | Clearly separate `/budget` (*"Planned Allocation"*) from `/expenses` (*"Actual Expenditures"*). Envelope allocations are planning targets, not actual cash outlays. | **Mitigated in IA** |
| **IA-RSK-02** | **Period Attribution Ambiguity:** Calendar-month expense date vs. salary pay period mismatch leading to inconsistent period views. | **RESOLVED by Phase 1 v2.0.0:** User explicitly selects the calendar month as the authoritative Financial Period. Dates provide chronological order within the period but never override the period boundary. | **Resolved by Baseline** |
| **IA-RSK-03** | **Missing Salary Gating Ambiguity:** Users attempting to log expenses or savings in a month with zero recorded salary. | **RESOLVED by Phase 1 v2.0.0:** Sequential record gating (`Financial Period → Recorded Salary → Expenses / Savings`) enforced in normal UI; creation is strictly blocked with a redirect to record salary first. | **Resolved by Baseline** |
| **IA-RSK-04** | **Excess Outflow Display Ambiguity:** Total outflows exceeding recorded salary displaying misleading negative spendable numbers. | **RESOLVED by Phase 1 v2.0.0:** Primary Remaining Estimate displays `PKR 0` alongside an explicit warning banner: *"Your recorded expenses and savings exceed this period's recorded salary by PKR X."* | **Resolved by Baseline** |
| **IA-RSK-05** | **Calculation Kernel Bloat:** Non-MVP balance sheet modules (Investments, Loans, Insurance) contaminating MVP cash flow calculations. | **RESOLVED by Phase 1 v2.0.0:** Kernel is strictly scoped to `Recorded Salary - Actual Expenses - Actual Savings`. Post-MVP modules are cleanly segregated. | **Resolved by Baseline** |
| **IA-RSK-06** | **Omission of ZBB from Navigation:** Legacy layout omitted budget route, confusing users. | Established `/budget` as a primary navigation item directly adjacent to `/salary` in both desktop sidebar and mobile drawer. | **Mitigated in Layout** |
| **IA-RSK-07** | **Period Confusion across Routes:** Navigating between screens losing the active period context. | Financial Period context (`periodYear`, `periodMonth`) is centralized in the sticky header selector and propagated consistently across all ledger views. | **Mitigated in Header** |
| **IA-RSK-08** | **Mobile Data Density Overload:** Financial tables with 6+ columns cause horizontal scroll breakage on mobile. | Designed responsive card-based summaries for mobile viewports, reserving multi-column tables for desktop screens >= 768px. | **Mitigated in UI Spec** |

---

## 19. Phase 2 Gate Review & Formal Verification

### PHASE 2 STATUS: COMPLETE (Canonical IA & User Flows Formally Approved)

**Audit Evaluation & Verification Checklist:**
1. [x] **Canonical Phase 1 Baseline Adherence:** Fully aligned with Phase 1 v2.0.0 (`docs/phase-1-discovery-and-requirements.md`). Zero contradictions or unauthorized scope expansions.
2. [x] **Core Product Flow Established:** Sequential flow `Select Financial Period → Record Salary → Manage Expenses / Savings → Review Period` is the foundation of all diagrams and IA specifications.
3. [x] **Financial Period Navigation Model:** Fully documented conceptual selector `Financial Period [ October 2026 ▼ ]`, including period switching, creation, historical review, and independent editing.
4. [x] **Sequential Monthly Record Gating:** Gating enforced: normal UI blocks adding expenses or savings to any period lacking recorded salary. Gating directs users to `/salary`.
5. [x] **Dual-Responsibility Dashboard:** Strictly separated Selected Financial Period Summary (current month) from Cross-Period Historical Aggregates (Last 3M, 6M, 12M, All Time).
6. [x] **Historical Financial Period Independence:** Explicitly documented that each month is independent; editing past months recalculates only that period's snapshot and cross-period aggregates from raw records without mutating other months.
7. [x] **Zero-Based Budgeting Integrity:** Formalized Unallocated Budget Pool (`Income - Allocations = 0`) without conflating allocations with actual expenses or savings. Rollover behavior explicitly deferred.
8. [x] **Primary User Journeys Completed:** Individual diagrams and step-by-step descriptions for Journeys A, B, C, D, E, and F.
9. [x] **Cross-Period Ambiguity Prevention:** Financial Period context is explicit on every view and modal; transaction dates are purely chronological and never override period boundaries.
10. [x] **MVP vs. Post-MVP Boundaries Preserved:** Loans, Insurance, Investments, advanced trendlines, and CSV exports cleanly staged outside active MVP workflows.
11. [x] **Terminology Audit Passed:** 100% compliant with Phase 1 standards. Prohibited terms ("Bank Balance", "Cash Pool", "Verified Cash", "Salary Received", "Guaranteed Available to Spend") eliminated.
12. [x] **No Code/Database Implementation Modified:** Zero application code, Mongoose models, database schemas, API routes, or UI components modified in this documentation run.

**Gate Outcome:** **PHASE 2 COMPLETE — APPROVED TO PROCEED TO PHASE 3.**

---

## 20. Recommended Next Action

With Phase 2 formally approved at Version 2.0.0, the engineering council recommends proceeding to **Phase 3: Wireframes & UI/UX Design** to translate these information architectures, user flows, and state contracts into low-fidelity and high-fidelity wireframes, design system tokens, and component specifications. Do NOT modify application code or database schemas.
