# FINTRACK — PHASE 3: WIREFRAMES & UI/UX DESIGN

**Project:** Fintrack (Personal Salary & Wealth Management Web Application)  
**Roles:** Senior UI/UX Designer, Frontend Architect, Accessibility Specialist, QA Lead  
**Workflow Stage:** Phase 3 — Wireframes & UI/UX Design (Step 3.3: High-Fidelity UI Design Specification)  
**Document Status:** **PHASE 3 STEP 3.3 STATUS: COMPLETE (High-Fidelity UI Design Approved)**  
**Document Version:** 1.3.0 (Phase 3 Baseline — Steps 3.1, 3.2 & 3.3 Complete)  
**Date:** November 2026  

---

# PART I — STEP 3.1: UI/UX REQUIREMENTS & SCREEN INVENTORY

## 1. Executive Summary & UI/UX Design Principles

This document establishes the canonical **UI/UX Requirements, Screen Inventory, and Low-Fidelity Wireframes** for Fintrack. It bridges the system architecture defined in Phase 1 (Discovery & Requirements v2.0.0) and Phase 2 (Information Architecture & User Flows v2.0.0) into concrete, actionable interface specifications.

### 1.1 Core Design Philosophy
Fintrack is a manually maintained personal cash flow and wealth planning tool built around **Salary-First Financial Discipline**. The interface must prioritize deterministic clarity, user agency, and cognitive calm:
1. **Financial Period as Context:** The interface never leaves the user guessing which month they are looking at. The user-selected calendar month (e.g., *October 2026*) is visibly anchored to every financial view.
2. **Sequential Clarity over Clutter:** The UI reinforces the approved lifecycle:
   $$\text{Select Financial Period} \longrightarrow \text{Record Primary Salary} \longrightarrow \text{Manage Expenses / Savings} \longrightarrow \text{Review Period}$$
3. **No Financial Drift or Ambiguity:** Planned budget allocations, actual expenses, actual savings, and remaining salary estimates are visually distinct entities. They are never rendered as interchangeable pools or confusing banking balances.
4. **Instant Comprehension:** Key metrics utilize clean typographic hierarchy, unambiguous currency formatting, and explicit percentage denominators.
5. **Calm Financial State:** Over-budget envelopes or excess outflows are highlighted with helpful, constructive alerts rather than punishing red error walls.

---

## 2. Comprehensive Screen Inventory (MVP)

All screens in the MVP scope are inventoried below. For each screen, the specification details its route, primary purpose, content sections, core user actions, and state handling contracts.

```
+---------------------------------------------------------------------------------------------------------+
|                                      FINTRACK MVP SCREEN INVENTORY                                      |
+----+-----------------------+-------------------+--------------------------------------------------------+
| #  | Screen Name           | Route             | Core Operational Purpose                               |
+----+-----------------------+-------------------+--------------------------------------------------------+
| 01 | Root Gateway          | /                 | Session evaluation & root navigation redirection       |
| 02 | User Sign In          | /login            | Authenticate existing users via email/password         |
| 03 | User Registration     | /register         | Register new user account credentials                  |
| 04 | Financial Onboarding  | /onboarding       | Base currency selection & optional baseline targets    |
| 05 | Executive Dashboard   | /dashboard        | Selected-period summary & cross-period historical analysis |
| 06 | Salary Management     | /salary           | Financial Period activation & primary salary ledger    |
| 07 | Zero-Based Budget     | /budget           | Planned category envelope allocation & pool balancing  |
| 08 | Expense Tracker       | /expenses         | Fixed vs. variable expense logging (salary-gated)      |
| 09 | Savings & Reserves    | /savings          | Emergency runway & goal contributions (salary-gated)   |
| 10 | Historical Reports    | /reports          | Multi-period aggregate analysis (3M / 6M / 12M / All)  |
| 11 | User Settings         | /settings         | Base currency config, target cushions, profile details |
+----+-----------------------+-------------------+--------------------------------------------------------+
```

---

### Screen 01: Root Gateway
- **Route:** `/`
- **Access Level:** Public / Gateway
- **Main Purpose:** Evaluates incoming user session and routes immediately to `/dashboard` if authenticated, or `/login` if unauthenticated.
- **Primary Content Sections:** Zero-flicker loading shell with animated brand logo while session resolution executes.
- **Main User Actions:** None (automatic server-side / client-side transition).
- **State Handling:**
  - *Loading:* Centered Fintrack logo with subtle pulse animation against `#f8fafc` background.
  - *Error:* Fallback to `/login` if session evaluation encounters an unhandled exception.

---

### Screen 02: User Sign In
- **Route:** `/login`
- **Layout Group:** `(auth)`
- **Access Level:** Public (Guest)
- **Main Purpose:** Allow registered ledger owners to authenticate into their private tenant workspace.
- **Primary Content Sections:**
  1. *Brand Header:* Fintrack icon, wordmark ("Salary & Wealth"), and supportive subtitle ("Welcome back to intentional financial discipline").
  2. *Credentials Form Card:*
     - Email address field (`type="email"`, autofocus, placeholder: `name@example.com`).
     - Password field (`type="password"`, with "show/hide password" toggle).
     - "Keep me signed in" checkbox (persists session cookie).
     - Primary Submit Button: `Sign In to Fintrack`.
  3. *Auxiliary Links:* "Don't have an account? Sign Up" navigation link.
- **Main User Actions:** Submit login credentials, toggle password visibility, navigate to registration.
- **State Handling:**
  - *Empty:* Pristine inputs with clear focus outlines.
  - *Loading:* Primary button displays spinner with text `Signing in...`, inputs disabled.
  - *Success:* Immediate server redirect to `/dashboard` (or intended redirect target).
  - *Error:* Inline callout banner: *"Invalid email or password. Please verify your credentials."* (ambiguous error to prevent user enumeration).

---

### Screen 03: User Registration
- **Route:** `/register`
- **Layout Group:** `(auth)`
- **Access Level:** Public (Guest)
- **Main Purpose:** Allow new users to register a secure account credentials profile.
- **Primary Content Sections:**
  1. *Brand Header:* Brand logo, title ("Start Your Salary-First Journey"), and value proposition teaser.
  2. *Registration Form Card:*
     - Full Name input (`type="text"`, placeholder: `Zain Raza`).
     - Email address input (`type="email"`).
     - Password input (`type="password"`, helper text: "Minimum 8 characters").
     - Confirm Password input (`type="password"`).
     - Primary Submit Button: `Create Account`.
  3. *Auxiliary Links:* "Already have an account? Sign In" link.
- **Main User Actions:** Submit account creation form, navigate to login.
- **State Handling:**
  - *Validation Error (Client):* Real-time inline field hints (e.g., *"Passwords do not match"*, *"Password must be at least 8 characters"*).
  - *Loading:* Button shows spinner with text `Creating account...`, inputs disabled.
  - *Success:* Account created, session cookie established, automatic forward to `/onboarding`.
  - *Server Error:* Callout alert: *"An account with this email address already exists. Please sign in instead."*

---

### Screen 04: Financial Profile Onboarding
- **Route:** `/onboarding`
- **Layout Group:** `(auth)`
- **Access Level:** Authenticated (First-Time User)
- **Main Purpose:** Establish foundational financial profile preferences, primarily base currency.
- **Primary Content Sections:**
  1. *Welcome Header:* Progress indicator (Step 1 of 1), header ("Configure Your Financial Profile").
  2. *Base Currency Selection (Mandatory):*
     - Radio card grid / Select dropdown preconfigured with **PKR (Pakistani Rupee - ₨)** as default, plus major currencies: USD ($), EUR (€), GBP (£), AED (AED), SAR (SAR).
     - Microcopy: *"This sets the currency symbol and formatting across all your ledgers. Can be adjusted later in Settings."*
  3. *Proposed Financial Baselines (Optional & Non-Blocking):*
     - *Target Monthly Income:* Currency input field (optional proposed target to help calculate savings rate goals).
     - *Emergency Fund Cushion Target:* Horizon selector pills: `3 Months`, `6 Months (Recommended)`, `9 Months`, `12 Months`.
  4. *Action Footer:* Primary button `Launch Workspace`, secondary text link `Skip optional targets`.
- **Main User Actions:** Select base currency, enter optional benchmark targets, complete setup.
- **State Handling:**
  - *Loading:* Primary button shows `Setting up workspace...`.
  - *Success:* Redirects to `/dashboard` with banner prompting the activation of the first Financial Period.
  - *Error:* Toast alert: *"Failed to save preferences. Please try again."*

---

### Screen 05: Executive Financial Dashboard
- **Route:** `/dashboard`
- **Layout Group:** `(app)` (Wrapped in `AppShell`)
- **Access Level:** Authenticated
- **Main Purpose:** Serve as the command center with two clearly segregated responsibilities: selected-month performance vs. cross-period historical analysis.
- **Primary Content Sections:**
  1. *Section A — Selected Financial Period Summary:*
     - *Context Banner:* Prominently displays active month (e.g., `Financial Period: October 2026`).
     - *Quick Action:* `Log Expense` button (conditionally enabled; guides to `/salary` if month lacks salary).
     - *4-Column Period KPI Card Grid:*
       - **Recorded Salary:** Total primary net income for the month. Immutable; never decremented.
       - **Total Actual Expenses:** Cumulative out-of-pocket spending (with sub-chips: *Fixed* vs. *Variable*).
       - **Total Actual Savings:** Cumulative contributions to goals (non-expense accounting).
       - **Recorded Salary Remaining (Estimate):** Formula: `Salary - Actual Expenses - Actual Savings`.
     - *Excess Outflow Presentation Banner:* If outflows exceed salary, Remaining KPI shows `PKR 0` and an explicit amber/rose warning banner appears: *"Your recorded expenses and savings exceed this period's recorded salary by PKR [Amount]"*.
     - *Period Health Ratio Row:* Savings Rate Gauge (`Savings / Salary × 100`), Expense Ratio Gauge (`Expenses / Salary × 100`), Fixed Living Cost Burden (`Fixed / Salary × 100`).
     - *Category Budget Burn Teaser:* Progress bars showing top 4 category allocations consumed by actual expenses.
     - *Recent Transactions Table:* 5 most recent expenses for the selected period with quick link to `/expenses`.
  2. *Section B — Historical / Aggregate Analysis:*
     - *Standardized Range Selector:* Interactive pill group: `[ Last 3 Months ]`, `[ Last 6 Months ]`, `[ Last 12 Months / 1 Year ]`, `[ All Time ]`.
     - *Core Aggregate Summary Cards:* Total Recorded Salary, Total Actual Expenses, Total Actual Savings, Average Monthly Salary, Average Monthly Expenses, Average Monthly Savings, and Aggregate Savings Rate (`Total Savings ÷ Total Salary × 100`).
- **Main User Actions:** Switch Financial Period in header, change historical reporting range, click "Log Expense", view category details.
- **State Handling:**
  - *No Financial Period Activated (Empty State):* Clean onboarding card: *"No Financial Period active for [Month]. Select a month and record your salary to begin your payday allocation."* Primary action: `Activate Period & Record Salary`.
  - *Period Active, Zero Expenses/Savings:* Remaining equals 100% of Recorded Salary, savings rate is 0%, encouragement badge to allocate budget envelopes in `/budget`.
  - *Loading:* Skeleton cards for KPI cards and transaction rows.

---

### Screen 06: Salary Management & Period Activation
- **Route:** `/salary`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Activate new Financial Periods by recording primary monthly net salary, and maintain the historical salary ledger.
- **Primary Content Sections:**
  1. *Page Header:* Title "Salary & Financial Periods", subtitle, primary button `Record Primary Salary`.
  2. *Financial Period Activation Card (Create / Edit Form):*
     - Calendar Month Selector: Month (1–12) and Year (numeric/picker). Authoritative selector.
     - Primary Salary Amount Input (`inputMode="decimal"`, currency prefix, max 2 decimals).
     - Employer / Income Source (text input, max 150 chars).
     - Payment / Deposit Date (date picker; provides chronological record within the period; does not override selected month).
     - Notes (optional textarea).
     - Submit Button: `Save Primary Salary & Activate Period`.
  3. *Historical Salary Ledger Table:*
     - Columns: Financial Period (e.g., *Oct 2026*), Payment Date, Source, Amount, Status Badge (`Active Period` / `Historical`), Actions (`Edit`, `Delete`).
     - Pagination Controls: 20 records per page.
- **Main User Actions:** Select calendar month, enter and save primary salary, edit historical salary records, switch active period.
- **State Handling:**
  - *Single Primary Salary Invariant:* If the selected month already has a recorded salary, the form switches into "Edit Existing Salary" mode with notice: *"Editing this period's salary will recalculate its remaining estimate without changing other months."*
  - *Empty:* Empty ledger state illustration: *"No salary records found. Record your first monthly compensation above."*
  - *Loading:* Table row skeletons.

---

### Screen 07: Zero-Based Budget Allocation
- **Route:** `/budget`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Forward-looking planning tool to partition recorded primary salary across category envelopes until the Unallocated Budget Pool equals zero.
- **Primary Content Sections:**
  1. *Page Header:* Title "Zero-Based Budget Allocation", period context indicator (`Planning Context: October 2026`).
  2. *The ZBB Equalizer Banner:*
     - Left: `Recorded Primary Salary: PKR 300,000`
     - Middle: `- Total Planned Allocations: PKR 300,000`
     - Right: `= Unallocated Budget Pool: PKR 0`
     - Status Indicator:
       - Balanced (`Pool == 0`): Emerald badge *"Zero-Based Budget Balanced! Every rupee has a purpose."*
       - Under-Allocated (`Pool > 0`): Blue/Slate badge *"PKR X remaining to allocate across planned envelopes."*
       - Over-Allocated (`Pool < 0`): Amber badge *"Over-allocated by PKR X. Reduce planned envelopes to balance."*
  3. *Category Allocation Grid (14 Pre-Seeded Categories):*
     - Group 1: Fixed Living Costs (Housing, Utilities, Tuition, Healthcare, Groceries, etc.).
     - Group 2: Savings Envelopes (Emergency Reserve, Wealth Goal).
     - Group 3: Variable Lifestyle (Dining, Leisure, Apparel, etc.).
     - Per Category Card/Row: Category icon & label, planned envelope input field, actual expenses logged to date, remaining envelope cap, visual consumption progress bar.
  4. *Quick Action Toolbar:* `Save Allocation Plan`, `Reset to Previous Month's Plan`.
- **Main User Actions:** Enter planned envelope figures, view real-time pool calculation, save allocation plan.
- **State Handling:**
  - *Period Without Recorded Salary (Gated State):* Screen displays clear notice: *"Please record salary for [Month Year] before configuring budget allocations."* Action button redirects to `/salary`.
  - *No Prior Allocations:* Envelope inputs initialize to 0.00; Unallocated Pool equals 100% of Recorded Salary.
  - *Loading:* Skeleton cards for budget envelopes.

---

### Screen 08: Expense Tracker & Outflows Ledger
- **Route:** `/expenses`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Log actual out-of-pocket expenditures, categorize as Fixed or Variable, and monitor burn against active period envelopes.
- **Primary Content Sections:**
  1. *Page Header:* Title "Expense Tracker", selected period context (`Financial Period: October 2026`), primary button `Log Expense`.
  2. *Period Summary Metric Strip:* Total Actual Spend, Fixed Living Costs total, Variable Discretionary total, Remaining Envelope Balance.
  3. *Filter & Search Toolbar:*
     - Search description input.
     - Category filter dropdown (14 categories).
     - Classification filter toggle (`All`, `Fixed`, `Variable`).
  4. *Paginated Expenses Ledger Table:*
     - Columns: Transaction Date, Description, Category (with icon), Classification (`Fixed` / `Variable` badge), Amount, Actions (`Edit`, `Delete`).
     - Footer: Total count, pagination controls (20 per page).
  5. *Log / Edit Expense Modal Dialog:*
     - Authoritative period confirmation (read-only chip: `Financial Period: October 2026`).
     - Amount input (`inputMode="decimal"`, currency prefix).
     - Classification toggle: `Fixed` (rent, bills) vs. `Variable` (groceries, leisure).
     - Category selector (14 pre-seeded categories).
     - Transaction Date (date picker; defaults to today; orders transaction within period).
     - Description (text input, max 255 chars).
     - Notes (optional textarea).
- **Main User Actions:** Open log modal, filter/search transactions, edit/delete expense rows.
- **State Handling:**
  - *Sequential Gating State (No Recorded Salary):* Gating banner blocks modal launch: *"No recorded salary found for [Month Year]. Please record salary to activate this period before logging expenses."* Button redirects to `/salary`.
  - *Empty State (Salary Recorded, Zero Expenses):* Friendly illustration: *"No expenses recorded for [Month Year] yet. Log your first expenditure above."*
  - *Loading:* Table row skeletons.

---

### Screen 09: Savings Goals & Emergency Reserves
- **Route:** `/savings`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Track dedicated emergency reserve runway, maintain long-term savings goals, and log period savings contributions (strictly non-expense accounting).
- **Primary Content Sections:**
  1. *Page Header:* Title "Savings & Reserves", period context indicator, primary buttons `Record Contribution` and `New Savings Goal`.
  2. *Emergency Fund Showcase Card:*
     - Header: "Emergency Reserve Fund" with shield icon.
     - Runway Indicator: e.g., `4.2 of 6.0 Months Funded`.
     - Monthly Fixed Cost Baseline (derived from fixed expenses / budget).
     - Accumulated Total vs. Target Target Amount (progress bar & percentage).
  3. *Savings Goals Grid:*
     - Goal cards for active targets (Down Payment, Wedding, Education, etc.).
     - Cards show: Goal Name, Category, Accumulated Amount, Target Amount, Target Date, Progress Circle.
  4. *Recent Contributions Ledger Table:*
     - Log of contributions made in the selected period (Date, Target Goal, Amount, Notes).
  5. *Record Contribution Modal Dialog:*
     - Period confirmation badge (`Financial Period: October 2026`).
     - Target Goal dropdown.
     - Contribution Amount (`inputMode="decimal"`).
     - Date & Notes.
     - Notice: *"Savings contributions increment your goal balance and monthly savings rate. They are never counted as expenses."*
- **Main User Actions:** Create savings goal, log period contribution, edit goal targets.
- **State Handling:**
  - *Sequential Gating State:* Gating notice blocks contributions if selected period lacks recorded salary.
  - *Empty Goals:* Placeholder card encouraging user to create their first Emergency Fund goal.
  - *Loading:* Skeleton cards for goal progress widgets.

---

### Screen 10: Historical Reports & Multi-Period Analysis
- **Route:** `/reports`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Analyze multi-period financial trends, average burn rates, and cumulative savings performance across standardized reporting windows.
- **Primary Content Sections:**
  1. *Page Header:* Title "Financial Reports & Historical Analysis", subtitle explaining cross-period analysis.
  2. *Standardized Reporting Range Selector (Pills):*
     - `[ Last 3 Months ]` `[ Last 6 Months ]` `[ Last 12 Months / 1 Year ]` `[ All Time ]`
  3. *Core Historical Aggregate KPI Cards:*
     - **Total Recorded Salary:** Cumulative income across periods in range.
     - **Total Actual Expenses:** Cumulative expenses (Fixed + Variable breakdown).
     - **Total Actual Savings:** Cumulative savings contributions.
     - **Average Monthly Salary:** Mean monthly compensation.
     - **Average Monthly Expenses:** Mean monthly burn.
     - **Average Monthly Savings:** Mean monthly savings.
     - **Aggregate Savings Rate:** $\frac{\text{Total Actual Savings}}{\text{Total Recorded Salary}} \times 100$.
  4. *Historical Period Comparison Table:*
     - Columns: Financial Period, Recorded Salary, Actual Expenses, Actual Savings, Savings Rate, Net Remaining.
  5. *Post-MVP Boundary Teaser:*
     - Clean, discreet placeholder: *"Advanced graphical trendlines and CSV export will be available in upcoming releases."* (No active broken buttons).
- **Main User Actions:** Toggle reporting ranges, sort comparison table by period.
- **State Handling:**
  - *Single Active Period (Insufficient Historical Data):* Displays notice: *"Showing aggregate data for your 1 recorded period. As you complete more months, multi-period averages will populate."*
  - *Loading:* Skeleton KPI cards and comparison table rows.

---

### Screen 11: User Preferences & Settings
- **Route:** `/settings`
- **Layout Group:** `(app)`
- **Access Level:** Authenticated
- **Main Purpose:** Manage user profile preferences, base currency, target benchmarks, and session termination.
- **Primary Content Sections:**
  1. *Profile Information Card:* Full Name, Email Address (read-only indicator in MVP).
  2. *Financial Configuration Card:*
     - Base Currency Selector (PKR default, USD, EUR, GBP, AED, SAR). Notice: *"Changing currency updates display symbols across all screens."*
     - Target Monthly Income (reference benchmark).
     - Target Emergency Fund Cushion (3, 6, 9, 12 months).
  3. *Session & Security Card:*
     - "Sign Out of Fintrack" button.
     - App version indicator (`Fintrack v2.0.0`).
- **Main User Actions:** Change base currency, update emergency cushion horizon, sign out.
- **State Handling:**
  - *Save State:* Button shows inline checkmark: `Preferences saved`.
  - *Error:* Inline banner alerting user to retry.

---

## 3. Shared UI Component Specifications

To guarantee interface consistency, the following shared UI primitives must be standardized across all views:

```
+-----------------------------------------------------------------------------------------------+
|                                    SHARED UI COMPONENT MAP                                    |
+------------------------------+----------------------------------------------------------------+
| Component Category           | Component Primitives                                           |
+------------------------------+----------------------------------------------------------------+
| Layout & Navigation          | AppShell, Header, Sidebar, MobileDrawer, PageHeader            |
| Period Controls              | FinancialPeriodSelector, HistoricalPeriodBanner, GatingBanner  |
| Cards & Data Displays        | MetricKpiCard, SummaryCard, ProgressRing, ProgressBar          |
| Forms & Inputs               | MonetaryInput, SelectDropdown, RadioTogglePill, DatePicker     |
| Tables & Lists               | DataTable, TableRow, TableHeader, StatusBadge, PaginationBar   |
| Feedback & Overlays          | ModalDialog, ConfirmationDialog, AlertBanner, ToastNotification|
+------------------------------+----------------------------------------------------------------+
```

### 3.1 Application Shell & Navigation
- **Persistent Header:** Sticky top bar (`h-16`), backdrop blur (`bg-white/90 backdrop-blur-md`), containing:
  - Mobile hamburger trigger (`< 768px`);
  - Dynamic breadcrumb path (`Category / Screen Title`);
  - **Financial Period Selector Dropdown;**
  - User avatar with initials and profile dropdown.
- **Desktop Sidebar:** Fixed left column (`w-64`), border-r (`border-slate-200`), containing brand logo, grouped navigation links, active route highlight (`bg-emerald-50 text-emerald-800`), and Post-MVP items staged with "Later" badges.
- **Mobile Drawer:** Flyout navigation drawer on screens `< 768px`, with dark semi-transparent backdrop overlay, dismissible via tap or Escape key.

### 3.2 The Financial Period Selector Dropdown
- **Conceptual Design:**
  $$\text{Financial Period: } [\text{ October 2026 } \blacktriangledown]$$
- **Dropdown Menu Contents:**
  1. *Active / Current Period Indicator:* Highlighted row with emerald radio badge.
  2. *Historical Periods List:* Chronological descending list of previously activated periods (e.g., *Sep 2026, Aug 2026*).
  3. *Divider Line.*
  4. *Action Row:* `+ Activate New Period` (direct trigger guiding user to select a new month and enter salary).
- **Behavior:** Clicking a past period instantly updates application context without page reload. Switching is strictly read-only navigation.

### 3.3 Cards & Data Display Primitives
- **Metric KPI Card:**
  - Container: Rounded-xl (`rounded-xl`), clean border (`border border-slate-200`), white background (`bg-white`), subtle shadow (`shadow-xs`).
  - Header: Small uppercase tracking label (`text-xs font-semibold text-slate-500 uppercase tracking-wider`).
  - Primary Metric: Large bold typography (`text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight`).
  - Subtitle / Microcopy: Contextual badge or calculation breakdown (e.g., *"Fixed: PKR 120,000 · Variable: PKR 65,000"*).
- **Excess Outflow Warning Banner:**
  - Container: Amber/Rose rounded-lg container (`bg-amber-50 border border-amber-200 text-amber-900`).
  - Icon: Alert triangle.
  - Message: *"Your recorded expenses and savings exceed this period's recorded salary by [Currency] [Amount]."*

### 3.4 Form & Input Primitives
- **Monetary Input (`MonetaryInput`):**
  - Prefix: Static currency badge (e.g., `PKR` or `₨`) anchored on the left.
  - Properties: `inputMode="decimal"`, `step="0.01"`, `placeholder="0.00"`.
  - Mobile Behavior: Triggers numeric decimal keyboard on mobile devices.
  - Invariance: Rejects negative values and inputs exceeding 90 trillion.
- **Classification Toggle Pill (`Fixed` vs. `Variable`):**
  - Two-segmented radio pill button:
    - `Fixed`: Badge with lock/pin icon (Rent, utilities, tuition).
    - `Variable`: Badge with tag/bag icon (Groceries, dining, entertainment).
- **Modal Dialog Pattern:**
  - Centered dialog overlay with accessible focus trap;
  - Header with title and explicit period context chip;
  - Clear "Cancel" secondary button and high-contrast "Save" primary action button;
  - Escape key dismisses without saving.

---

## 4. Financial Period UX & Interaction Contracts

The Information Architecture mandates absolute clarity around calendar-month Financial Periods.

### 4.1 The Core Sequential Gating Experience
```
+-------------------------------------------------------------------------------------------------+
| GATING RULE: No expenses or savings can be created in a period without recorded salary.        |
+-------------------------------------------------------------------------------------------------+
```
1. **User attempts to log an outflow in an unactivated month:**
   - The user selects *November 2026* in the header.
   - The system detects no recorded primary salary document exists for November 2026.
   - On `/expenses` or `/savings`, the "Log" button is disabled or replaced with `Activate Period`.
   - A prominent **Gating Notice Card** is displayed:
     > **Financial Period Not Activated**  
     > *November 2026 has no recorded salary yet. To log expenses or savings for this month, please record your primary salary first.*  
     > `[ Record November 2026 Salary ]` $\rightarrow$ Redirects to `/salary` with November pre-selected.

2. **Once salary is entered on `/salary`:**
   - November 2026 is activated;
   - Gating banners automatically lift;
   - Expense forms, savings contribution dialogs, and budget envelope grids become fully interactive.

### 4.2 Historical Period Inspection & Revision Experience
1. When viewing any past period (e.g., *September 2026*):
   - A persistent subtle neutral indicator banner renders beneath the header:
     ```
     +-----------------------------------------------------------------------------------------------------------------+
     | [i] Historical Period: September 2026                                                                           |
     | You are viewing records for September 2026. Any edits will update this period's ledger and recompute relevant    |
     | aggregate reports. Historical records remain fully editable.                                                    |
     +-----------------------------------------------------------------------------------------------------------------+
     ```
     - Styled in clean neutral slate tones (`bg-slate-100 border border-slate-200 text-slate-700`).
     - Labeled clearly with `Historical Period` badge alongside the month and year.
     - Strictly non-alarming: avoids amber/red warning cues (which are reserved exclusively for excess outflows).
     - Full editability preserved: zero restrictions on editing historical salary, expenses, or savings.
2. The user edits an expense in September 2026:
   - Form saves the update to September 2026;
   - September 2026 summary metrics recalculate immediately;
   - October 2026 and November 2026 remain untouched;
   - Cross-period reporting aggregates re-aggregate from raw records.

---

## 5. Financial Data Presentation Standards

To prevent cognitive conflation and eliminate accounting drift, the UI enforces strict visual boundaries between the five core domain concepts:

```
+----------------------------------------------------------------------------------------------------+
| DOMAIN CONCEPT                    | VISUAL TREATMENT & PLACEMENT          | MEANING TO USER        |
+-----------------------------------+---------------------------------------+------------------------+
| 1. Recorded Salary                | Bold Slate/Dark Neutral (/salary, /dash)| Factual manual inflow  |
| 2. Planned Budget Allocation      | Blue/Indigo Envelopes (/budget)       | Forward-looking plan   |
| 3. Actual Expenses                | Rose/Slate Outflow badges (/expenses) | Real money spent       |
| 4. Actual Savings                 | Emerald/Green Goal chips (/savings)   | Real money reserved    |
| 5. Recorded Salary Remaining (Est)| Emerald (or Amber 0 + Warning) (/dash)| Calculated remainder   |
+----------------------------------------------------------------------------------------------------+
```

### Mathematical Presentation Contracts:
1. **Planned vs. Actual:**
   - `/budget` displays planned category envelope caps (e.g., *Planned Dining: PKR 20,000*).
   - `/expenses` displays actual logged transactions (e.g., *Actual Dining to Date: PKR 14,500*).
   - The UI never subtracts planned allocations from recorded salary to compute remaining spendable money.
2. **Savings as Non-Expense Accounting:**
   - When a user logs a PKR 30,000 contribution to their Emergency Fund:
     - Goal balance increases by PKR 30,000;
     - Monthly savings rate increases;
     - Recorded Salary Remaining (Estimate) decreases by PKR 30,000;
     - **Total Monthly Expenses is NOT increased.**
3. **Excess Outflow Warning State:**
   - Formula: $\text{Outflows} = \text{Actual Expenses} + \text{Actual Savings}$.
   - If $\text{Outflows} > \text{Recorded Salary}$:
     - Remaining KPI renders: **`PKR 0`** (never a negative number).
     - Dedicated warning banner renders directly below:
       *"Your recorded expenses and savings exceed this period's recorded salary by PKR [Amount]."*

---

## 6. Responsive UX & Viewport Specifications

Fintrack must provide seamless usability across Desktop, Tablet, and Mobile devices.

```
+-------------------+-------------------+-------------------------------------------------------------+
| Viewport          | Breakpoint Width  | Layout Adaptations & Interaction Patterns                   |
+-------------------+-------------------+-------------------------------------------------------------+
| Desktop           | >= 1025px         | - Fixed 240px sidebar navigation                            |
|                   |                   | - 4-column KPI metric card grid                             |
|                   |                   | - Multi-column tabular data ledgers                         |
|                   |                   | - Side-by-side budget envelope allocation panels            |
+-------------------+-------------------+-------------------------------------------------------------+
| Tablet            | 641px – 1024px    | - Collapsible sidebar or slide-over drawer                  |
|                   |                   | - 2-column KPI card grid                                    |
|                   |                   | - Compact tabular ledgers with horizontal scroll safety     |
|                   |                   | - 2-column category budget grid                             |
+-------------------+-------------------+-------------------------------------------------------------+
| Mobile            | 320px – 640px     | - Full-width layout with sticky header                      |
|                   |                   | - Slide-over drawer with 44px+ touch targets                |
|                   |                   | - 1-column stacked KPI cards                                |
|                   |                   | - Card-based stacked list rows (replaces wide data tables)  |
|                   |                   | - Floating Action Button (FAB) at bottom-right (+)          |
|                   |                   | - Numeric decimal virtual keypads (inputMode="decimal")     |
+-------------------+-------------------+-------------------------------------------------------------+
```

---

## 7. Accessibility (a11y) & Usability Requirements

The interface must achieve baseline compliance with **WCAG 2.1 Level AA**.
1. **Keyboard Traversal & Focus Management:** Logical sequential tab order, visible focus rings (`focus-visible:ring-2 focus-visible:ring-emerald-600`), modal focus traps, and Escape key dismissal.
2. **Form Labeling & Field Error Association:** Explicit `<label>` elements via `htmlFor`, errors linked via `aria-describedby`, and live error announcements via `aria-live`.
3. **Contrast Compliance:** Minimum contrast of 4.5:1 for body copy and 3:1 for large graphical indicators.
4. **Mandated Manual Terminology:** Strictly preferred manual terminology enforced; zero banking or liquidity terms.

---

## 8. Existing Design System Audit

```
+-------------------------------------------------------------------------------------------------+
|                             EXISTING DESIGN SYSTEM AUDIT FINDINGS                               |
+----------------------+--------------------------------------------------------------------------+
| Category             | Verified Repository Artifacts & Current Implementation State             |
+----------------------+--------------------------------------------------------------------------+
| Tailwind CSS Engine  | Tailwind CSS v4 with @tailwindcss/turbopack configured in package.json   |
| Global Tokens (CSS)  | app/globals.css defines root CSS variables for slate neutrals and emerald|
| Typography           | Geist Sans (variable) & Geist Mono configured in app/layout.tsx          |
| Application Shell    | components/layout/app-shell.tsx, header.tsx, sidebar.tsx implemented     |
| Icon Library         | components/ui/icons.tsx (custom hand-crafted SVG components)             |
| UI Card Prototype    | components/ui/placeholder-card.tsx (used across placeholder routes)      |
| Route Placeholders   | app/(app)/* contains 9 placeholder route files rendering static cards    |
+----------------------+--------------------------------------------------------------------------+
```

---

## 9. MVP Boundaries & Strict Exclusions

```
+-------------------------------------------------------------------------------------------------+
|                                    SCOPE BOUNDARY ENFORCEMENT                                   |
+----------------------------------------------------+--------------------------------------------+
| STRICTLY IN-SCOPE (MVP UI/UX)                      | STRICTLY OUT-OF-SCOPE (POST-MVP / REJECTED)|
+----------------------------------------------------+--------------------------------------------+
| 1. Financial Period management & switching         | 1. Bank account tracking / balance sync    |
| 2. Primary salary recording per period             | 2. Bank API integrations (Plaid/Yodlee)    |
| 3. Sequential gating (salary before expenses/sav)  | 3. Salary "Pending" / "Received" states    |
| 4. Zero-Based Budget category envelope allocation  | 4. Internal bank-to-bank transfer tools    |
| 5. Fixed vs. Variable expense logging              | 5. Loans, EMI amortization tracking        |
| 6. Dedicated emergency fund & goal contributions   | 6. Insurance policy registries             |
| 7. Selected period dashboard summary               | 7. Investment portfolio management         |
| 8. Standardized historical reporting (3M/6M/12M/All| 8. Advanced trend charts & CSV export      |
| 9. User profile & base currency config (PKR default| 9. Multi-currency ledger mixing per user   |
+----------------------------------------------------+--------------------------------------------+
```

---

## 10. Step 3.1 Verification & Sign-off

### STEP 3.1 STATUS: COMPLETE (UI/UX Requirements & Screen Inventory Approved)

---

# PART II — STEP 3.2: LOW-FIDELITY WIREFRAMES & STRUCTURAL LAYOUT SPECIFICATIONS

## 11. Step 3.2 Overview & Wireframing Methodology

Step 3.2 translates the screen inventory and shared elements into low-fidelity structural wireframes for all **11 approved MVP screens**. 

### Design Constraints Followed:
- **Grayscale Focus:** Focus strictly on hierarchy, layout proportions, interaction patterns, and ergonomics; no decorative illustrations, custom color palettes, or drop shadow styling.
- **Responsive Triplets:** Every screen defines explicit layouts for **Desktop ($\ge 1025\text{px}$)**, **Tablet ($641\text{px} - 1024\text{px}$)**, and **Mobile ($320\text{px} - 640\text{px}$)**.
- **Zero-Drift Financial Rules:** Absolute compliance with Phase 1 v2.0.0 and Phase 2 v2.0.0 domain models.

---

## 12. Shared Application Shell Wireframes

All authenticated workspace screens (`/dashboard`, `/salary`, `/budget`, `/expenses`, `/savings`, `/reports`, `/settings`) share the persistent `AppShell` container.

### 12.1 Desktop Application Shell ($\ge 1025\text{px}$)

```
+-----------------------------------------------------------------------------------------------------------------------+
| [LOGO] Fintrack                | Breadcrumb: Overview / Dashboard   Financial Period: [ October 2026 v ]    (User: ZR)|
| Salary & Wealth Management     |                                                                                       |
+--------------------------------+---------------------------------------------------------------------------------------+
| FINANCIAL MANAGEMENT           | PAGE TITLE & CONTEXT BANNER                                                           |
| [*] Dashboard                  | Subtitle or Period Indicator                                                          |
| [ ] Salary                     |                                                                                       |
| [ ] Budget                     | +-----------------------------------------------------------------------------------+ |
| [ ] Expenses                   | | MAIN WORKSPACE CONTENT CONTAINER (Max Width: 1440px, Centered)                     | |
| [ ] Savings                    | |                                                                                   | |
|                                | |                                                                                   | |
| ANALYSIS & CONFIG              | |                                                                                   | |
| [ ] Reports                    | |                                                                                   | |
| [ ] Settings                   | |                                                                                   | |
|                                | |                                                                                   | |
| COMMITMENTS (Later)            | |                                                                                   | |
| [ ] Loans         [Later]      | |                                                                                   | |
| [ ] Insurance     [Later]      | |                                                                                   | |
| [ ] Investments   [Later]      | +-----------------------------------------------------------------------------------+ |
|                                |                                                                                       |
| User: Zain Raza (PKR)          |                                                                                       |
+--------------------------------+---------------------------------------------------------------------------------------+
```

### 12.2 Tablet Application Shell ($641\text{px} - 1024\text{px}$)
- **Sidebar:** Collapses to a slim icon-only sidebar ($72\text{px}$) or a slide-over drawer triggered by the hamburger icon.
- **Header:** Sticky top ($56\text{px}$), title truncated if long, Financial Period dropdown compact.
- **Content Container:** 2-column metric cards, responsive tables with horizontal scroll indicators.

### 12.3 Mobile Application Shell ($320\text{px} - 640\text{px}$)
- **Top Header:** Sticky ($56\text{px}$): `[ = ] Fintrack Logo` on the left, `[ Oct 2026 v ]` and `(ZR)` avatar on the right.
- **Navigation Drawer:** Off-canvas slide-over drawer from left, dark semi-transparent backdrop overlay ($50\%$ black), $44\text{px}+$ touch targets. Dismissed by backdrop tap, close `[X]`, or Escape key.
- **Main Content:** 1-column vertically stacked layouts with $16\text{px}$ gutter padding. Tables transform into stacked card lists.

### 12.4 The Financial Period Selector Dropdown Wireframe

```
Closed State:
+--------------------------------------+
| Financial Period: [ October 2026 v ] |
+--------------------------------------+

Opened Dropdown State:
+-----------------------------------------------------------+
| Financial Period: [ October 2026 ^ ]                      |
+-----------------------------------------------------------+
| SELECT FINANCIAL PERIOD                                   |
| (•) October 2026 (Active Selected Period)                 |
| ( ) September 2026 (Historical Period)                    |
| ( ) August 2026 (Historical Period)                       |
| ( ) July 2026 (Historical Period)                         |
|-----------------------------------------------------------|
| [ + Activate New Financial Period ]                       |
+-----------------------------------------------------------+
```
- **Clicking a Past Period:** Navigates view context to that historical month in read-only mode, rendering the yellow historical context banner.
- **Clicking `+ Activate New Period`:** Opens a creation modal or redirects to `/salary` with an unactivated calendar month pre-selected.

---

## 13. Screen-by-Screen Low-Fidelity Wireframes

---

### Screen 01: Root Gateway (`/`)

#### Desktop & Mobile Wireframe
```
+---------------------------------------------------------------------------------------+
|                                                                                       |
|                                                                                       |
|                                     [   LOGO   ]                                      |
|                                       Fintrack                                        |
|                              Salary & Wealth Management                               |
|                                                                                       |
|                                  [ o o o Loading ]                                    |
|                             Evaluating active session...                              |
|                                                                                       |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```
- **Order & Hierarchy:** Centered brand lockup $\rightarrow$ animated loading pulse $\rightarrow$ session redirect.
- **Responsive Adaptations:** Identical centered layout across desktop, tablet, and mobile.
- **Actions:** Zero user actions required.
- **States:**
  - *Loading:* Pulse indicator.
  - *Success (Authenticated):* Redirects immediately to `/dashboard`.
  - *Success (Unauthenticated):* Redirects immediately to `/login`.
  - *Error:* Ambiguous failure automatically falls back to `/login`.

---

### Screen 02: User Sign In (`/login`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+---------------------------------------------------------------------------------------+
|                                                                                       |
|                             +-----------------------------------+                     |
|                             | [LOGO] Fintrack                   |                     |
|                             | Sign in to your financial ledger  |                     |
|                             |-----------------------------------|                     |
|                             | [!] Error alert renders here      |                     |
|                             |                                   |                     |
|                             | Email Address                     |                     |
|                             | [ name@example.com              ] |                     |
|                             |                                   |                     |
|                             | Password                          |                     |
|                             | [ ••••••••••••••            (eye) ] |                     |
|                             |                                   |                     |
|                             | [X] Keep me signed in on this device                    |
|                             |                                   |                     |
|                             | [   Sign In to Fintrack (btn)   ] |                     |
|                             |-----------------------------------|                     |
|                             | New to Fintrack? [ Create Account ]|                    |
|                             +-----------------------------------+                     |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Card centered, fixed width $420\text{px}$.
- **Mobile ($320\text{px} - 640\text{px}$):** Card borders disappear; full-width form filling viewport with $20\text{px}$ side padding. Button height $48\text{px}$ for touch ergonomics.

#### State Contracts
- *Empty:* Focus automatically set to Email field.
- *Loading:* Button displays spinner: `[ Signing in... ]`, fields disabled.
- *Validation Error:* Red outline on field with caption: `Please enter a valid email address`.
- *Server Error:* Amber/Red banner: `Invalid email or password. Please try again.`

---

### Screen 03: User Registration (`/register`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+---------------------------------------------------------------------------------------+
|                                                                                       |
|                             +-----------------------------------+                     |
|                             | [LOGO] Fintrack                   |                     |
|                             | Create your private workspace     |                     |
|                             |-----------------------------------|                     |
|                             | Full Name                         |                     |
|                             | [ Zain Raza                     ] |                     |
|                             |                                   |                     |
|                             | Email Address                     |                     |
|                             | [ zain@example.com              ] |                     |
|                             |                                   |                     |
|                             | Password (min 8 characters)       |                     |
|                             | [ ••••••••••••••            (eye) ] |                     |
|                             |                                   |                     |
|                             | Confirm Password                  |                     |
|                             | [ ••••••••••••••            (eye) ] |                     |
|                             |                                   |                     |
|                             | [     Create Account (btn)      ] |                     |
|                             |-----------------------------------|                     |
|                             | Already registered? [ Sign In ]   |                     |
|                             +-----------------------------------+                     |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Fixed $440\text{px}$ centered container.
- **Mobile:** Full viewport height, sticky bottom `Create Account` button if viewport is short.

#### State Contracts
- *Validation (Client):* Live indicator: `Password must be at least 8 characters`, `Passwords do not match`.
- *Loading:* Button shows `[ Creating account... ]`.
- *Success:* Forwards automatically to `/onboarding`.
- *Error:* Alert banner: `An account with this email address already exists. Sign in instead.`

---

### Screen 04: Financial Profile Onboarding (`/onboarding`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+---------------------------------------------------------------------------------------+
|                                                                                       |
|                 +---------------------------------------------------+                 |
|                 | STEP 1 OF 1: INITIALIZE FINANCIAL PROFILE         |                 |
|                 | Configure your baseline financial preferences     |                 |
|                 |---------------------------------------------------|                 |
|                 | 1. SELECT BASE CURRENCY (Mandatory)               |                 |
|                 | [ (•) PKR (₨) ]  [ ( ) USD ($) ]  [ ( ) EUR (€) ] |                 |
|                 | [ ( ) GBP (£) ]  [ ( ) AED (AED)] [ ( ) SAR (SAR)]|                 |
|                 | Note: Preconfigured for Pakistani Rupee (PKR).    |                 |
|                 |                                                   |                 |
|                 | 2. TARGET MONTHLY INCOME (Optional Benchmark)     |                 |
|                 | [ PKR | 0.00                                    ] |                 |
|                 | Used as a planning reference for savings targets. |                 |
|                 |                                                   |                 |
|                 | 3. EMERGENCY FUND TARGET HORIZON (Optional)       |                 |
|                 | [ 3 Months ] [ 6 Months (Rec) ] [ 9M ] [ 12M ]    |                 |
|                 | Baseline living expense reserve multiplier.       |                 |
|                 |---------------------------------------------------|                 |
|                 | [ Complete Setup & Launch ]   [ Skip optional ]   |                 |
|                 +---------------------------------------------------+                 |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Width $580\text{px}$ centered. Currency cards 3 per row.
- **Mobile:** Currency cards 2 per row. Stacked inputs, primary button full width.

#### State Contracts
- *Loading:* `[ Initializing workspace... ]`.
- *Success:* Navigates to `/dashboard` with banner: `Welcome to Fintrack! Please select a month and record salary to activate your first Financial Period.`

---

### Screen 05: Executive Financial Dashboard (`/dashboard`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Period: [ October 2026 v ]                                        (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| SECTION A: SELECTED FINANCIAL PERIOD SUMMARY (October 2026)                                                           |
| Current Period: October 2026                                              [ + Log Expense ]   [ + Record Salary ]     |
|                                                                                                                       |
| +-------------------+ +-------------------+ +-------------------+ +-------------------------------------------------+ |
| | RECORDED SALARY   | | TOTAL ACTUAL EXP. | | TOTAL ACTUAL SAV. | | RECORDED SALARY REMAINING (ESTIMATE)             | |
| | PKR 300,000       | | PKR 185,000       | | PKR 60,000        | | PKR 55,000                                      | |
| | Fixed: 120k/Var:65| | Outflows to date  | | Non-Expense Goals | | Formula: Salary - Expenses - Savings            | |
| +-------------------+ +-------------------+ +-------------------+ +-------------------------------------------------+ |
|                                                                                                                       |
| [!] EXCESS OUTFLOW WARNING BANNER (Renders ONLY if Outflows > Salary)                                                 |
| "Your recorded expenses and savings exceed this period's recorded salary by PKR 15,000. Display remaining: PKR 0"    |
|                                                                                                                       |
| PERIOD FINANCIAL RATIOS:                                                                                              |
| Savings Rate: [ 20.0% =======               ]   Expense Ratio: [ 61.7% ====================       ]                   |
|                                                                                                                       |
| +---------------------------------------------------------+ +-------------------------------------------------------+ |
| | TOP BUDGET ENVELOPE BURN (October 2026)                 | | RECENT EXPENSES (October 2026)         [View All /expenses]| |
| | Housing:     PKR 80,000 / 80,000  [====================]| | Oct 24 · Monthly Groceries       PKR 14,500 (Variable)    | |
| | Groceries:   PKR 35,000 / 40,000  [=================   ]| | Oct 22 · Fuel / Transportation   PKR  6,000 (Variable)    | |
| | Utilities:   PKR 25,000 / 25,000  [====================]| | Oct 20 · Electric Bill           PKR 25,000 (Fixed)       | |
| | Dining:      PKR 15,000 / 10,000  [====================]! | Oct 18 · Tuition Fee             PKR 40,000 (Fixed)       | |
| +---------------------------------------------------------+ +-------------------------------------------------------+ |
|                                                                                                                       |
| SECTION B: HISTORICAL / AGGREGATE ANALYSIS                                                                            |
| Reporting Range: [ Last 3 Months ]  [*Last 6 Months*]  [ Last 12 Months / 1 Year ]  [ All Time ]                      |
|                                                                                                                       |
| +-----------------------+ +-----------------------+ +-----------------------+ +-------------------------------------+ |
| | TOTAL RECORDED SALARY | | TOTAL ACTUAL EXPENSES | | TOTAL ACTUAL SAVINGS  | | AGGREGATE SAVINGS RATE              | |
| | PKR 1,800,000         | | PKR 1,120,000         | | PKR 380,000           | | 21.1% (Total Savings ÷ Total Salary)| |
| +-----------------------+ +-----------------------+ +-----------------------+ +-------------------------------------+ |
| | Avg Monthly Salary: PKR 300,000  |  Avg Monthly Expenses: PKR 186,667  |  Avg Monthly Savings: PKR 63,333         | |
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Tablet Layout Adaptation ($641\text{px} - 1024\text{px}$)
- **Period KPI Band:** 2 rows of 2 cards each.
  - Row 1: `Recorded Salary` & `Total Actual Expenses`.
  - Row 2: `Total Actual Savings` & `Recorded Salary Remaining (Estimate)`.
- **Widgets:** Envelope Burn and Recent Expenses stack vertically.
- **Section B:** Historical aggregate cards wrap into a $2 \times 2$ grid.

#### Mobile Layout Adaptation ($320\text{px} - 640\text{px}$)
- **Period KPI Band:** 1-column vertically stacked cards. Remaining Estimate card placed prominently at the top.
- **Mobile Quick Action (Approved FAB):** Floating Action Button (FAB) anchored near bottom-right (`bottom-6 right-6`), circular `+` button with accessible label `aria-label="Log new expense"` to trigger Log Expense modal. Scroll container enforces `pb-24` bottom padding to prevent content or navigation overlap.
- **Recent Transactions:** Rendered as stacked list items:
  ```
  +-------------------------------------------------------+
  | Monthly Groceries                    PKR 14,500       |
  | Oct 24, 2026 · Groceries             [Variable Badge] |
  +-------------------------------------------------------+
  ```
- **Historical Analysis:** Pill selector scrolls horizontally; metrics displayed as a compact stacked summary.

#### State Contracts
- *Empty (Unactivated Period):*
  ```
  +-----------------------------------------------------------------------------+
  | No Financial Period active for November 2026.                               |
  | You must record your monthly salary before logging expenses or savings.     |
  | [ + Record Salary & Activate November 2026 (btn) ]                          |
  +-----------------------------------------------------------------------------+
  ```
- *Loading:* Skeleton pulse cards.
- *Excess Outflow State:* Remaining KPI displays `PKR 0` in amber; full-width warning banner explains exact overage.

---

### Screen 06: Salary Management & Period Activation (`/salary`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Period: [ October 2026 v ]                                        (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| SALARY MANAGEMENT & FINANCIAL PERIODS                                                                                 |
| Activate monthly periods and manage your primary compensation ledger                                                  |
|                                                                                                                       |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | RECORD PRIMARY SALARY & ACTIVATE FINANCIAL PERIOD                                                                 | |
| |-------------------------------------------------------------------------------------------------------------------| |
| | Select Calendar Month (Authoritative Boundary)        Primary Net Salary Amount                                   | |
| | [ Month: October (10) v ]  [ Year: 2026 v ]           [ PKR | 300,000.00                                        ] | |
| |                                                                                                                   | |
| | Income Source / Employer                              Payment / Deposit Date (Chronological record only)          | |
| | [ Systems Ltd                                       ] [ 2026-10-01                                              ] | |
| |                                                                                                                   | |
| | Notes (Optional)                                                                                                  | |
| | [ Regular monthly base salary                                                                                   ] | |
| |                                                                                                                   | |
| | [ Save Primary Salary & Activate Period (btn) ]                                                                   | |
| +-------------------------------------------------------------------------------------------------------------------+ |
|                                                                                                                       |
| HISTORICAL SALARY LEDGER                                                                                              |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
| | Financial Period | Payment Date     | Source           | Amount           | Status           | Actions            | |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
| | October 2026     | Oct 01, 2026     | Systems Ltd      | PKR 300,000      | [Active Period]  | [Edit]  [Delete]   | |
| | September 2026   | Sep 01, 2026     | Systems Ltd      | PKR 300,000      | [Historical]     | [Edit]  [Delete]   | |
| | August 2026      | Aug 01, 2026     | Systems Ltd      | PKR 280,000      | [Historical]     | [Edit]  [Delete]   | |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
| Showing 1-3 of 3 periods                                                                    [ < Prev ] [ 1 ] [ Next > ]|
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Form fields stack into 2 columns. Table retains all columns with compact padding.
- **Mobile ($320\text{px} - 640\text{px}$):** Form fields stack into 1 column. Table transforms into card rows:
  ```
  +-------------------------------------------------------+
  | October 2026                         PKR 300,000      |
  | Paid: Oct 01, 2026 · Systems Ltd     [Active Period]  |
  | [ Edit Record ]                      [ Delete ]       |
  +-------------------------------------------------------+
  ```

#### State Contracts
- *Period Already Has Salary:* Notice appears: `October 2026 already has a recorded salary. Editing will update this period's snapshot without affecting other months.` Button changes to `Update Salary Record`.
- *Empty:* `No salary records found. Complete the form above to activate your first period.`
- *Validation Error:* `Amount must be greater than 0 with at most 2 decimal places.`

---

### Screen 07: Zero-Based Budget Allocation (`/budget`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Period: [ October 2026 v ]                                        (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| ZERO-BASED BUDGET ALLOCATION                                                                                          |
| Planning Context: October 2026                                                                                        |
|                                                                                                                       |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | THE ZERO-BASED BUDGET EQUALIZER                                                                                   | |
| | Recorded Primary Salary: PKR 300,000  -  Total Planned: PKR 300,000  =  Unallocated Budget Pool: PKR 0           | |
| | Status: [✓ ZERO-BASED BUDGET BALANCED! Every rupee is assigned to an envelope.]                                   | |
| +-------------------------------------------------------------------------------------------------------------------+ |
|                                                                                                                       |
| Actions: [ Save Allocation Plan (Primary) ]   [ Copy Last Month's Envelopes ]   [ Reset All to 0 ]                    |
|                                                                                                                       |
| 1. FIXED LIVING COSTS (Non-negotiable obligations)                                                                    |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
| | Category                  | Planned Envelope    | Actual Spend        | Remaining Cap       | Burn Progress Bar   | |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
| | [icon] Housing / Rent     | [ PKR | 80,000.00 ] | PKR 80,000          | PKR 0               | [=================] | |
| | [icon] Utilities / Power  | [ PKR | 25,000.00 ] | PKR 25,000          | PKR 0               | [=================] | |
| | [icon] Children Tuition   | [ PKR | 40,000.00 ] | PKR 40,000          | PKR 0               | [=================] | |
| | [icon] Groceries Baseline | [ PKR | 35,000.00 ] | PKR 28,000          | PKR 7,000           | [=============    ] | |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
|                                                                                                                       |
| 2. SAVINGS ENVELOPES (Intentional reserves)                                                                           |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
| | [icon] Emergency Reserve  | [ PKR | 60,000.00 ] | PKR 60,000 (Saved)  | PKR 0               | [=================] | |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
|                                                                                                                       |
| 3. VARIABLE LIFESTYLE (Discretionary)                                                                                 |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
| | [icon] Dining Out         | [ PKR | 15,000.00 ] | PKR 12,000          | PKR 3,000           | [============     ] | |
| | [icon] Apparel & Shopping | [ PKR | 10,000.00 ] | PKR  8,000          | PKR 2,000           | [===========      ] | |
| +---------------------------+---------------------+---------------------+---------------------+---------------------+ |
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Envelope rows display Planned input on left, burn bar and actual spend on right.
- **Mobile ($320\text{px} - 640\text{px}$):**
  - Equalizer banner sticks to top or directly under header.
  - Categories transform into card items:
    ```
    +-------------------------------------------------------+
    | [icon] Housing / Rent                                 |
    | Planned: [ PKR | 80,000.00 ]                          |
    | Spent to Date: PKR 80,000 (100% Consumed)             |
    | [===================================================] |
    +-------------------------------------------------------+
    ```

#### State Contracts
- *Period Without Salary (Gated):* Screen blocked with alert: `October 2026 has no recorded salary. Record salary to configure your zero-based budget.` Action: `[ Record Salary ]`.
- *Over-Allocated:* Equalizer displays amber badge: `Over-allocated by PKR 15,000. Reduce planned envelopes to balance.`
- *Under-Allocated:* Equalizer displays blue badge: `PKR 25,000 unallocated. Assign remainder to envelopes or savings.`

---

### Screen 08: Expense Tracker (`/expenses`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Period: [ October 2026 v ]                                        (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| EXPENSE TRACKER & OUTFLOWS                                                                                            |
| Selected Period: October 2026                                                                     [ + Log Expense ]   |
|                                                                                                                       |
| SUMMARY STRIP:                                                                                                        |
| Total Spend: PKR 185,000  |  Fixed Costs: PKR 120,000 (64.9%)  |  Variable Costs: PKR 65,000 (35.1%)                  |
|                                                                                                                       |
| FILTER TOOLBAR:                                                                                                       |
| [ Search expenses...        ]  [ Category: All (14) v ]  [ Type: All v | Fixed | Variable ]  [ Filter Date v ]        |
|                                                                                                                       |
| EXPENSES LEDGER TABLE:                                                                                                |
| +--------------+-------------------------+--------------------+---------------+---------------+---------------------+ |
| | Date         | Description             | Category           | Type          | Amount        | Actions             | |
| +--------------+-------------------------+--------------------+---------------+---------------+---------------------+ |
| | Oct 24, 2026 | Hyperstar Grocery Run   | Groceries          | [Variable]    | PKR 14,500.00 | [Edit]  [Delete]    | |
| | Oct 22, 2026 | PSO Fuel Station        | Transportation     | [Variable]    | PKR  6,000.00 | [Edit]  [Delete]    | |
| | Oct 20, 2026 | K-Electric Bill         | Utilities          | [Fixed]       | PKR 25,000.00 | [Edit]  [Delete]    | |
| | Oct 18, 2026 | Beaconhouse Tuition     | Education          | [Fixed]       | PKR 40,000.00 | [Edit]  [Delete]    | |
| | Oct 05, 2026 | Apartment Rent          | Housing            | [Fixed]       | PKR 80,000.00 | [Edit]  [Delete]    | |
| +--------------+-------------------------+--------------------+---------------+---------------+---------------------+ |
| Showing 1-5 of 18 records                                                                   [ < Prev ] [ 1 ] [ Next > ]|
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Log / Edit Expense Modal Dialog Wireframe
```
+-----------------------------------------------------------------------+
| LOG EXPENSE                                                           |
| Financial Period Context: [ October 2026 (Authoritative) ]            |
|-----------------------------------------------------------------------|
| Amount                                                                |
| [ PKR | 0.00                                                        ] |
|                                                                       |
| Classification (Mandatory)                                            |
| (•) Fixed (Rent, tuition, utilities)   ( ) Variable (Dining, grocery) |
|                                                                       |
| Category                                                              |
| [ Select 1 of 14 Pre-seeded Categories                              v]|
|                                                                       |
| Transaction Date (Chronological order inside period)                  |
| [ 2026-10-24                                                        ] |
|                                                                       |
| Description                                                           |
| [ e.g., Monthly Grocery Run                                         ] |
|                                                                       |
| Notes (Optional)                                                      |
| [ Extra notes...                                                    ] |
|-----------------------------------------------------------------------|
| [ Save Expense (Primary btn) ]             [ Cancel ]                 |
+-----------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Filter toolbar inputs wrap to 2 rows. Table retains all columns.
- **Mobile ($320\text{px} - 640\text{px}$):**
  - Floating Action Button (FAB) with `+` icon anchored fixed at bottom-right (`bottom-6 right-6`), triggering the Log Expense modal (`aria-label="Log new expense"`). Content padded with `pb-24` to prevent content overlap.
  - Table transforms into card rows:
    ```
    +-------------------------------------------------------+
    | Hyperstar Grocery Run                    PKR 14,500   |
    | Oct 24, 2026 · Groceries                 [Variable]   |
    | [ Edit ]                                 [ Delete ]   |
    +-------------------------------------------------------+
    ```

#### State Contracts
- *Gated State (No Salary in Period):* `+ Log Expense` disabled. Gating banner renders: `No recorded salary for October 2026. Record salary to activate this period before logging expenses.` `[ Record Salary ]`.
- *Empty (Zero Expenses):* `No expenses logged for October 2026 yet. Click "Log Expense" to record an outflow.`

---

### Screen 09: Savings Goals & Emergency Reserves (`/savings`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Period: [ October 2026 v ]                                        (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| SAVINGS GOALS & EMERGENCY RESERVES                                                                                    |
| Selected Period: October 2026                             [ + Record Contribution ]   [ + Create New Savings Goal ]   |
|                                                                                                                       |
| EMERGENCY FUND SHOWCASE (Primary Resilience Pillar)                                                                   |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | [SHIELD] DEDICATED EMERGENCY FUND                                                                                 | |
| | Target Runway: 6.0 Months  |  Monthly Baseline Overhead: PKR 120,000  |  Target Goal: PKR 720,000                         | |
| | Accumulated Reserve: PKR 480,000 (66.7% Funded — 4.0 Months of Runway Secured)                                    | |
| | Progress: [=============================================                 ]                                        | |
| +-------------------------------------------------------------------------------------------------------------------+ |
|                                                                                                                       |
| ACTIVE SAVINGS TARGETS:                                                                                               |
| +---------------------------------+ +---------------------------------+ +---------------------------------+           |
| | House Down Payment              | | Annual Family Takaful           | | Children Higher Education       |           |
| | Target: PKR 2,000,000           | | Target: PKR 150,000             | | Target: PKR 1,000,000           |           |
| | Saved:  PKR 650,000 (32.5%)     | | Saved:  PKR 112,500 (75.0%)     | | Saved:  PKR 250,000 (25.0%)     |           |
| | Progress: [=========          ] | | Progress: [================     ] | | Progress: [=======            ] |           |
| | [ + Contribute ]       [ Edit ] | | [ + Contribute ]       [ Edit ] | | [ + Contribute ]       [ Edit ] |           |
| +---------------------------------+ +---------------------------------+ +---------------------------------+           |
|                                                                                                                       |
| PERIOD SAVINGS CONTRIBUTIONS AUDIT (October 2026)                                                                     |
| (Note: Savings contributions increment goal totals and savings rate. They are strictly NEVER added to expenses.)      |
| +--------------+-------------------------+-------------------------+---------------+--------------------------------+ |
| | Date         | Target Goal             | Notes                   | Amount        | Actions                        | |
| +--------------+-------------------------+-------------------------+---------------+--------------------------------+ |
| | Oct 02, 2026 | Dedicated Emergency Fund| Monthly payday reserve  | PKR 60,000.00 | [Edit]  [Delete]               | |
| +--------------+-------------------------+-------------------------+---------------+--------------------------------+ |
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Record Contribution Modal Dialog Wireframe
```
+-----------------------------------------------------------------------+
| RECORD SAVINGS CONTRIBUTION                                           |
| Financial Period Context: [ October 2026 (Authoritative) ]            |
|-----------------------------------------------------------------------|
| Target Goal                                                           |
| [ Select Goal: Dedicated Emergency Fund                             v]|
|                                                                       |
| Contribution Amount                                                   |
| [ PKR | 0.00                                                        ] |
|                                                                       |
| Contribution Date                                                     |
| [ 2026-10-02                                                        ] |
|                                                                       |
| Notes                                                                 |
| [ Payday transfer to emergency reserve                              ] |
|-----------------------------------------------------------------------|
| (i) Notice: Contributions increase goal balances and savings rates.   |
|     They are NOT counted as expenses.                                 |
|-----------------------------------------------------------------------|
| [ Save Contribution (btn) ]                [ Cancel ]                 |
+-----------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Goal cards render in $2 \times 2$ grid.
- **Mobile ($320\text{px} - 640\text{px}$):**
  - Emergency Fund card stacks metrics vertically.
  - Goal cards stack 1 per row with large touch targets.

#### State Contracts
- *Gated State:* Blocked if selected period lacks recorded salary.
- *Zero Goals:* Card prompting user to set up their primary Emergency Reserve.

---

### Screen 10: Historical Reports (`/reports`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Financial Reports & Analytics                                               (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| HISTORICAL REPORTS & MULTI-PERIOD ANALYSIS                                                                            |
| Evaluate cumulative cash flow and macro savings trajectories across completed periods                                 |
|                                                                                                                       |
| STANDARDIZED REPORTING RANGE SELECTOR:                                                                                |
| [ Last 3 Months ]  [*Last 6 Months*]  [ Last 12 Months / 1 Year ]  [ All Time ]                                       |
|                                                                                                                       |
| MULTI-PERIOD AGGREGATE SUMMARY (Last 6 Months: May 2026 – Oct 2026)                                                   |
| +-----------------------+ +-----------------------+ +-----------------------+ +-------------------------------------+ |
| | TOTAL RECORDED SALARY | | TOTAL ACTUAL EXPENSES | | TOTAL ACTUAL SAVINGS  | | AGGREGATE SAVINGS RATE              | |
| | PKR 1,800,000         | | PKR 1,120,000         | | PKR 380,000           | | 21.1% (Total Savings ÷ Total Salary)| |
| +-----------------------+ +-----------------------+ +-----------------------+ +-------------------------------------+ |
|                                                                                                                       |
| PERIOD AVERAGES:                                                                                                      |
| Avg Monthly Salary: PKR 300,000  |  Avg Monthly Spend: PKR 186,667  |  Avg Monthly Savings: PKR 63,333                |
|                                                                                                                       |
| PERIOD COMPARISON AUDIT TABLE:                                                                                        |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
| | Period           | Recorded Salary  | Actual Expenses  | Actual Savings   | Savings Rate     | Net Remaining      | |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
| | October 2026     | PKR 300,000      | PKR 185,000      | PKR 60,000       | 20.0%            | PKR 55,000         | |
| | September 2026   | PKR 300,000      | PKR 190,000      | PKR 60,000       | 20.0%            | PKR 50,000         | |
| | August 2026      | PKR 280,000      | PKR 175,000      | PKR 50,000       | 17.9%            | PKR 55,000         | |
| | July 2026        | PKR 280,000      | PKR 180,000      | PKR 50,000       | 17.9%            | PKR 50,000         | |
| +------------------+------------------+------------------+------------------+------------------+--------------------+ |
|                                                                                                                       |
| [Post-MVP Teaser]: Advanced graphical trendline charts and multi-tab CSV exports are scheduled for future releases.   |
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet:** Aggregate cards $2 \times 2$ grid. Table horizontally scrollable.
- **Mobile ($320\text{px} - 640\text{px}$):**
  - Range pills scroll horizontally.
  - Aggregate cards stacked.
  - Table transforms into period summary cards (Month, Salary, Expenses, Savings, Savings Rate).

#### State Contracts
- *Only 1 Period Recorded:* Notice: `Displaying aggregate data for your 1 recorded period. More comparative analytics will populate as future months are logged.`

---

### Screen 11: User Preferences & Settings (`/settings`)

#### Desktop Layout ($\ge 1025\text{px}$)
```
+-----------------------------------------------------------------------------------------------------------------------+
| Fintrack [Sidebar]             | Preferences & Configuration                                                 (User: ZR)|
+--------------------------------+---------------------------------------------------------------------------------------+
| USER PREFERENCES & SETTINGS                                                                                           |
| Manage profile baselines, display currency, and application session                                                   |
|                                                                                                                       |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | 1. PROFILE DETAILS                                                                                                | |
| | Full Name: [ Zain Raza                                    ]  Email: [ zain@example.com (Read-only)              ] | |
| +-------------------------------------------------------------------------------------------------------------------+ |
|                                                                                                                       |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | 2. FINANCIAL LOCALIZATION & BENCHMARKS                                                                            | |
| | Base Currency (Authoritative Formatting Symbol)                                                                    | |
| | [ (•) PKR (₨) ]   [ ( ) USD ($) ]   [ ( ) EUR (€) ]   [ ( ) GBP (£) ]   [ ( ) AED ]   [ ( ) SAR ]                 | |
| | Notice: Changing currency updates symbols across all ledgers. It does not perform foreign exchange conversion.    | |
| |                                                                                                                   | |
| | Target Monthly Net Income Benchmark                                                                               | |
| | [ PKR | 300,000.00                                                                                              ] | |
| |                                                                                                                   | |
| | Emergency Cushion Target Multiplier                                                                               | |
| | [ 3 Months ]   [ 6 Months (Active Default) ]   [ 9 Months ]   [ 12 Months ]                                       | |
| |                                                                                                                   | |
| | [ Save Financial Preferences (btn) ]                                                                              | |
| +-------------------------------------------------------------------------------------------------------------------+ |
|                                                                                                                       |
| +-------------------------------------------------------------------------------------------------------------------+ |
| | 3. SECURITY & SESSION TERMINATION                                                                                 | |
| | End your active session on this device:  [ Sign Out of Fintrack (btn) ]                                           | |
| | App Version: Fintrack v2.0.0 (MongoDB Canonical Baseline)                                                         | |
| +-------------------------------------------------------------------------------------------------------------------+ |
+-----------------------------------------------------------------------------------------------------------------------+
```

#### Tablet & Mobile Adaptations
- **Tablet & Mobile:** Stacked layout. Currency options displayed as a clean responsive grid or select picker. Buttons full width on mobile.

#### State Contracts
- *Save Success:* Inline confirmation: `Preferences updated successfully.`
- *Sign Out:* Destroys session cookie and routes to `/login`.

---

## 14. Mandatory Financial UX Rules Verification Matrix

The wireframes incorporate and enforce all 10 mandatory financial UX rules without exception:

| # | Mandatory Financial UX Principle | Concrete Enforcement in Step 3.2 Wireframes | Status |
| :-| :--- | :--- | :--- |
| 1 | **Financial Period is Calendar Month** | Authoritative Month & Year selector (`October 2026`) anchored in header and forms. | **Enforced** |
| 2 | **Zero Date Inference** | Payment dates and expense dates serve strictly chronological sorting; never infer period. | **Enforced** |
| 3 | **Period Context Permanently Visible** | Persistent header selector `Financial Period: [ Oct 2026 v ]` on every financial screen. | **Enforced** |
| 4 | **Sequential Record Gating** | Expense and savings forms locked until period salary is recorded. Clear gating notices. | **Enforced** |
| 5 | **Planned Allocations $\ne$ Actuals** | `/budget` manages planned envelope caps; `/expenses` logs real spend. No conflation. | **Enforced** |
| 6 | **Approved Calculation Kernel** | $\text{Remaining} = \text{Salary} - \text{Actual Expenses} - \text{Actual Savings}$ displayed clearly. | **Enforced** |
| 7 | **Excess Outflow Warning State** | Outflows > salary renders Remaining as `PKR 0` + prominent amber/red warning banner. | **Enforced** |
| 8 | **Savings are NOT Expenses** | Savings logged in `/savings` reduce remaining salary without inflating total expenses. | **Enforced** |
| 9 | **Isolated Historical Editing** | Past periods editable; recomputes only that period and cross-period raw aggregates. | **Enforced** |
| 10| **Zero Banking Clutter** | No bank accounts, bank balances, feeds, transfer tools, or Pending/Received states. | **Enforced** |

---

## 15. Design Decisions & Uncertainty Log

To maintain strict architectural governance, design specifications are partitioned into three transparent categories:

### Category A: Confirmed Requirements (From Phase 1 & 2 Canonical Baseline)
- Financial Period model based on explicit calendar months.
- Sequential gating (`Financial Period → Salary → Outflows`).
- Single primary recorded net salary per period.
- Separation of Zero-Based Budget envelopes from actual expenditures.
- Non-expense accounting for savings contributions.
- Standardized historical reporting ranges: Last 3M, 6M, 12M, All Time.
- Elimination of all banking/account-balance concepts.

### Category B: Layout Recommendations Proposed in Step 3.2
- **Persistent Header Selector Design:** Proposed `Financial Period: [ Month Year ▼ ]` dropdown with direct `+ Activate New Period` trigger.
- **Mobile Transformation of Ledgers:** Recommended transforming wide multi-column tables (Expenses, Salary, Historical Comparison) into stacked cards on viewports $< 640\text{px}$ to eliminate horizontal scrolling.
- **Excess Outflow Presentation Placement:** Recommended placing the excess warning banner directly below the 4-column KPI grid on the dashboard for immediate visual impact.
- **ZBB Equalizer Placement:** Recommended a persistent horizontal banner at the top of `/budget` showing `Salary - Allocations = Pool` with color-coded status badges.

### Category C: Approved Step 3.2 Design Decisions (Formally Resolved)
- **Decision 3.2-1 (Mobile Quick Action) — APPROVED: Floating Action Button (FAB)**
  - *Selected Option:* Floating Action Button (FAB).
  - *Detailed Requirements & Ergonomics:*
    1. Clearly identifiable `+` circular floating action button (`h-14 w-14`, rounded-full, high-contrast brand styling).
    2. Positioned fixed near the bottom-right corner of the mobile content area (`bottom-6 right-6`).
    3. Primary Action: Directly opens the Log Expense modal dialog for the selected Financial Period (gated by recorded salary).
    4. Safe Area & Anti-Overlap Protection: The mobile scroll container enforces bottom padding (`pb-24`) to ensure the button never obscures list items, pagination, or device safe-area home indicators.
    5. Accessibility: Provided with `aria-label="Log new expense"`, visible focus ring on keyboard tab, and full triggerability via Enter/Space.
    6. Layout Consistency: Desktop and tablet layouts remain consistent with their dedicated header and page-level action buttons; the FAB is rendered exclusively on mobile viewports ($< 640\text{px}$).
- **Decision 3.2-2 (Historical Period Indicator) — APPROVED: Neutral Banner**
  - *Selected Option:* Subtle Neutral Banner.
  - *Detailed Requirements & Presentation:*
    1. Renders directly below the persistent sticky header whenever the user inspects a historical Financial Period.
    2. Clearly labeled with `Historical Period` badge alongside the selected month and year (e.g., `Historical Period: September 2026`).
    3. Informational Copy: Explains that changes will update that historical period's records and recompute relevant aggregate reports.
    4. Full Editability Preserved: Historical records remain completely editable without artificial locks or restrictions.
    5. Non-Alarming Design: Styled in calm neutral slate tones (`bg-slate-100 border border-slate-200 text-slate-700`). High-contrast amber/red warning cues are strictly avoided for historical status, reserving amber exclusively for excess outflows (`Outflows > Salary`).

### Category D: Unresolved Open Decisions
- **Zero unresolved decisions.** All design decisions for Step 3.2 have been formally reviewed, approved, and closed.

---

## 16. Step 3.2 Verification & Sign-off

### PHASE 3 STEP 3.2 STATUS: COMPLETE (Design Decisions Formally Approved)

**Verification Checklist:**
1. [x] **All 11 MVP Screens Wireframed:** Desktop, tablet, and mobile structural layouts documented for screens 01 through 11.
2. [x] **Shared Layout Documented:** Header, Sidebar, Period Selector dropdown, and Mobile Drawer fully specified.
3. [x] **Content Hierarchy & Ordering Established:** Cards, forms, tables, and actions documented for each screen.
4. [x] **Complete State Handling:** Empty, loading, validation, success, error, gated, and historical states specified.
5. [x] **Mandatory Financial UX Rules Preserved:** 100% compliant with Phase 1 v2.0.0 and Phase 2 v2.0.0 baselines.
6. [x] **All Step 3.2 UX Decisions Formally Approved:** Decision 3.2-1 (Mobile FAB) and Decision 3.2-2 (Neutral Historical Banner) approved and recorded.
7. [x] **Zero Unresolved Open Decisions:** All uncertainty logs closed; zero remaining open items.
8. [x] **Zero Code Mutations:** Verified that no application code, UI components, database models, or API routes were modified.

---

# PART III — STEP 3.3: HIGH-FIDELITY UI DESIGN SPECIFICATION & DESIGN SYSTEM TOKENS

## 18. Executive Summary & Design System Foundations

Step 3.3 establishes the concrete, production-ready **High-Fidelity Visual Design Specification** for Fintrack. Building directly upon the approved Step 3.1 Screen Inventory and Step 3.2 Low-Fidelity Wireframes, this specification codifies exact color tokens, typography scales, spacing rules, interactive states, micro-interactions, component anatomy, and screen-by-screen layouts.

### 18.1 Color System & Semantic Palette
Fintrack’s color system is engineered for maximum legibility, calm financial focus, and zero cognitive fatigue. It extends the existing Tailwind CSS v4 setup and root variables defined in `app/globals.css`.

```
+-----------------------------------------------------------------------------------------------------------------------+
|                                              FINTRACK COLOR SYSTEM TOKENS                                             |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| Token Name        | Hex Code / Value   | Tailwind v4 Token      | Semantic Application & Usage Contract               |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| Canvas Background | #f8fafc            | bg-slate-50            | Global application viewport background              |
| Surface Card      | #ffffff            | bg-white               | Cards, modal dialogs, data table containers         |
| Canvas Foreground | #0f172a            | text-slate-900         | Primary headings, metric values, high-contrast text |
| Muted Foreground  | #64748b            | text-slate-500         | Subtitles, table headers, helper labels             |
| Subtle Foreground | #94a3b8            | text-slate-400         | Disabled states, breadcrumb dividers, icon outlines |
| Border Default    | #e2e8f0            | border-slate-200       | Standard container borders, card outlines, dividers |
| Border Subtle     | #f1f5f9            | border-slate-100       | Internal row dividers, subtle card separators       |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| BRAND EMERALD (Primary Theme & Positive Wealth Accents)                                                               |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| Brand-50          | #ecfdf5            | bg-emerald-50          | Light badge fills, active navigation highlights     |
| Brand-100         | #d1fae5            | bg-emerald-100         | Progress track backgrounds, subtle badge borders    |
| Brand-500         | #10b981            | bg-emerald-500         | Progress indicators, secondary brand accents        |
| Brand-600         | #059669            | bg-emerald-600         | Primary action buttons, FAB, active checkboxes      |
| Brand-700         | #047857            | text-emerald-700       | High-contrast positive badges, text metrics         |
| Brand-800         | #065f46            | text-emerald-800       | Dark active navigation text (WCAG AA compliant)     |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| SEMANTIC DOMAIN COLORS (Zero-Conflation Domain Mapping)                                                               |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
| Actual Expenses   | #e11d48 / #fff1f2  | text-rose-600 / rose-50| Out-of-pocket transactions, discretionary burn      |
| Actual Savings    | #059669 / #ecfdf5  | text-emerald-600 / 50  | Goal contributions, emergency fund runway (Non-exp) |
| Budget Planning   | #4f46e5 / #eef2ff  | text-indigo-600 / 50   | Forward-looking planned envelopes (/budget)         |
| Outflow Warnings  | #d97706 / #fffbeb  | text-amber-700 / 50    | Excess outflow alert banner (Outflows > Salary)     |
| Historical Status | #475569 / #f1f5f9  | text-slate-600 / 100   | Neutral Historical Period banner (Approved 3.2-2)   |
+-------------------+--------------------+------------------------+-----------------------------------------------------+
```

### 18.2 Typography Scale & Text Styles
Fintrack uses the **Geist Sans** variable font family for UI layout and **Geist Mono** for monetary amounts, numbers, and data tables.

```
+--------------------+------------+-------------+---------+---------------+---------------------------------------------+
| Typographic Role   | Font Size  | Line Height | Weight  | LetterSpacing | CSS / Tailwind Utility Mapping              |
+--------------------+------------+-------------+---------+---------------+---------------------------------------------+
| Display 1          | 32px (2rem)| 40px (2.5)  | Bold    | -0.025em      | text-3xl font-bold tracking-tight           |
| Heading 1 (Page)   | 24px (1.5) | 32px (2.0)  | Semibold| -0.02em       | text-2xl font-semibold tracking-tight       |
| Heading 2 (Card)   | 18px (1.125| 24px (1.5)  | Semibold| -0.015em      | text-lg font-semibold tracking-tight        |
| Heading 3 (Section)| 15px (.9375| 20px (1.25) | Medium  | -0.01em       | text-[15px] font-medium text-slate-800      |
| Body Primary       | 14px (.875)| 20px (1.25) | Regular | normal        | text-sm text-slate-900 leading-normal       |
| Body Muted         | 14px (.875)| 20px (1.25) | Regular | normal        | text-sm text-slate-500 leading-normal       |
| Caption / Subtitle | 12px (.75) | 16px (1.0)  | Medium  | +0.01em       | text-xs font-medium text-slate-500          |
| Overline Label     | 11px (.6875| 14px (.875) | Semibold| +0.05em (caps)| text-[11px] font-semibold uppercase tracking|
| Monetary Metric XL | 30px (1.875| 36px (2.25) | Bold    | -0.02em (mono)| text-3xl font-bold font-mono tracking-tight |
| Monetary Metric MD | 20px (1.25)| 24px (1.5)  | Semibold| -0.01em (mono)| text-xl font-semibold font-mono             |
| Tabular Cell Number| 13px (.8125| 16px (1.0)  | Medium  | normal (mono) | text-[13px] font-mono tabular-nums          |
+--------------------+------------+-------------+---------+---------------+---------------------------------------------+
```

### 18.3 Elevation, Shadows, Borders & Radius
- **Border Radii:**
  - Standard Inputs & Buttons: `rounded-lg` ($8\text{px}$).
  - Cards, Containers & Modals: `rounded-xl` ($12\text{px}$) to `rounded-2xl` ($16\text{px}$).
  - Badges, Pills & Floating Action Button (FAB): `rounded-full` ($9999\text{px}$).
- **Elevation Shadows:**
  - Flat Card: `shadow-xs` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`).
  - Hover Card / Dropdown: `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`).
  - Modal Dialogs & Mobile Drawer: `shadow-2xl` (`0 25px 50px -12px rgb(0 0 0 / 0.25)`).
  - Mobile Floating Action Button (FAB): `shadow-lg shadow-emerald-950/20` (high visual affordance).

### 18.4 Layout Grids, Breakpoints & Spacing
- **Responsive Breakpoints:**
  - Mobile Viewports: $320\text{px} - 640\text{px}$ (`< sm`).
  - Tablet Viewports: $641\text{px} - 1024\text{px}$ (`md` to `lg`).
  - Desktop Viewports: $\ge 1025\text{px}$ (`lg` to `2xl`).
- **Layout Spacing System (4px Base):**
  - Section Spacing: `space-y-6` ($24\text{px}$) or `space-y-8` ($32\text{px}$).
  - Card Internal Padding: `p-5 sm:p-6 lg:p-7`.
  - Grid Gaps: `gap-4 sm:gap-6`.
  - Main Viewport Max Width: `max-w-7xl` ($1280\text{px}$) centered with `mx-auto px-4 sm:px-6 lg:px-8`.

---

## 19. Detailed Screen-by-Screen High-Fidelity Design Specifications

---

### Screen 01: Root Gateway (`/`)
- **Route:** `/`
- **Layout:** Standalone full-viewport centered container (`min-h-screen bg-slate-50 flex items-center justify-center`).
- **Visual Design & Components:**
  1. *Brand Lockup:* $48\times 48\text{px}$ emerald rounded-2xl icon (`bg-emerald-600 shadow-md flex items-center justify-center`) with pristine white SVG logo path.
  2. *Title & Wordmark:* "Fintrack" in `text-2xl font-bold tracking-tight text-slate-900 mt-4`.
  3. *Loading Pulse:* Three animated horizontal dots in `bg-emerald-500` pulsing sequentially (`animate-pulse`).
  4. *Subtext:* "Evaluating active session..." in `text-xs text-slate-400 font-medium mt-2`.
- **States:** Transition screen only; automatically routes to `/dashboard` (if valid session cookie present) or `/login` (if session missing/expired).

---

### Screen 02: User Sign In (`/login`)
- **Route:** `/login`
- **Layout:** Clean centered card layout on desktop/tablet (`max-w-md w-full mx-auto my-auto p-4 sm:p-8`); full-bleed mobile viewport with edge-to-edge padding.
- **Component Anatomy & High-Fidelity Styling:**
  1. *Auth Card Container:* `bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs`.
  2. *Header:*
     - Icon: $36\times 36\text{px}$ `FintrackLogo` with brand emerald gradient.
     - Title: "Welcome back" (`text-xl font-bold tracking-tight text-slate-900`).
     - Subtitle: "Sign in to access your personal financial ledger." (`text-sm text-slate-500 mt-1`).
  3. *Error Alert Banner (When Active):*
     - Container: `bg-rose-50 border border-rose-200/80 rounded-xl p-3.5 mb-5 flex items-start gap-3 text-rose-800 text-xs font-medium`.
     - Icon: `AlertCircleIcon` in `text-rose-600 shrink-0`.
     - Copy: "Invalid email or password. Please verify your credentials and try again."
  4. *Form Fields:*
     - Email Input: `label` in `text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 block`. Input in `h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all`.
     - Password Input: Same height and styling; includes right-aligned $18\text{px}$ eye icon toggle button (`text-slate-400 hover:text-slate-600`).
     - "Remember this device" checkbox: `h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600`.
  5. *Primary Action Button:* `h-11 w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-sm shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 flex items-center justify-center gap-2`.
  6. *Footer Link:* "Don't have an account? Create one" in `text-xs text-slate-500 text-center mt-6 block hover:text-emerald-700 font-medium`.

---

### Screen 03: User Registration (`/register`)
- **Route:** `/register`
- **Layout:** Centered card layout (`max-w-md w-full mx-auto p-4 sm:p-8`).
- **Component Anatomy & Styling:**
  1. *Container:* `bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs`.
  2. *Header:* "Create your account" (`text-xl font-bold tracking-tight text-slate-900`) with subtitle: "Start your salary-first financial discipline."
  3. *Form Fields:* Full Name, Email Address, Password, and Password Confirmation fields.
  4. *Live Validation Indicator:* Below password, 4 subtle criteria pills (`text-[11px] font-medium text-slate-500` turning emerald upon completion):
     - `• 8+ characters` | `• Uppercase` | `• Number` | `• Passwords match`.
  5. *Submit Button:* Primary emerald button `Create Account`.

---

### Screen 04: Financial Profile Onboarding (`/onboarding`)
- **Route:** `/onboarding`
- **Layout:** Progressive setup card (`max-w-2xl w-full mx-auto my-8 p-4 sm:p-8`).
- **Component Anatomy & Styling:**
  1. *Progress Pill:* `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/60 mb-3`.
  2. *Header:* "Configure your financial profile" (`text-2xl font-bold text-slate-900 tracking-tight`).
  3. *Base Currency Selection Grid (Mandatory):*
     - Radio Card Grid: 3 columns desktop, 2 columns mobile (`grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4`).
     - Selected Card: `border-2 border-emerald-600 bg-emerald-50/40 p-4 rounded-xl flex items-center justify-between text-emerald-950 font-semibold shadow-xs`.
     - Default option: **PKR (Pakistani Rupee — ₨)** preselected.
     - Secondary options: USD ($), EUR (€), GBP (£), AED, SAR.
  4. *Target Income Benchmark (Optional):*
     - Monetary input container with static `PKR` prefix badge (`bg-slate-100 border-r border-slate-300 text-slate-600 text-xs font-semibold px-3 flex items-center`).
  5. *Emergency Fund Cushion Multiplier (Optional):*
     - Horizontal pill group: `3 Months`, `6 Months (Recommended)`, `9 Months`, `12 Months`.
     - Active pill: `bg-slate-900 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-xs`.
  6. *Actions:* Primary button `Launch Workspace` (`h-11 px-6 bg-emerald-600 text-white rounded-lg font-semibold text-sm`), secondary text button `Skip optional benchmarks`.

---

### Screen 05: Executive Financial Dashboard (`/dashboard`)
- **Route:** `/dashboard`
- **Layout:** Standard workspace grid inside `AppShell` (`max-w-7xl mx-auto space-y-6 pb-24 lg:pb-8`).
- **Component Anatomy & Styling:**
  1. *Section A Header & Context Banner:*
     - Header bar with title "Financial Dashboard" and current period pill (`bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-1 rounded-full border border-slate-200`).
     - Quick action buttons (desktop/tablet): `+ Log Expense` (`bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg`).
  2. *Historical Period Neutral Banner (When Viewing Past Month - Approved 3.2-2):*
     - `bg-slate-100/90 border border-slate-200/90 text-slate-700 px-4 py-3 rounded-xl flex items-center justify-between text-xs font-medium shadow-xs mb-4`.
     - Badge: `inline-flex px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-semibold mr-2`.
     - Message: "Historical Period: September 2026. Any changes made here will update this month's ledger and aggregate reports. Records remain fully editable."
  3. *4-Column Period KPI Card Grid:*
     - Card Base: `bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between`.
     - **Card 1 (Recorded Salary):**
       - Label: "RECORDED SALARY" (`text-[11px] font-semibold text-slate-500 uppercase tracking-wider`).
       - Value: `PKR 300,000` (`text-2xl sm:text-3xl font-bold font-mono text-slate-900 tracking-tight`).
       - Subtitle: "Primary net monthly inflow" (`text-xs text-slate-400 mt-1`).
     - **Card 2 (Total Actual Expenses):**
       - Label: "TOTAL ACTUAL EXPENSES" (`text-[11px] font-semibold text-slate-500 uppercase tracking-wider`).
       - Value: `PKR 185,000` (`text-2xl sm:text-3xl font-bold font-mono text-rose-600 tracking-tight`).
       - Sub-indicator: Chips for `Fixed: PKR 120k` (`text-slate-600`) and `Var: PKR 65k` (`text-rose-600`).
     - **Card 3 (Total Actual Savings):**
       - Label: "TOTAL ACTUAL SAVINGS" (`text-[11px] font-semibold text-slate-500 uppercase tracking-wider`).
       - Value: `PKR 60,000` (`text-2xl sm:text-3xl font-bold font-mono text-emerald-600 tracking-tight`).
       - Subtitle: "Contributions to reserve goals (Non-expense)" (`text-xs text-emerald-700 mt-1`).
     - **Card 4 (Recorded Salary Remaining Estimate):**
       - Label: "SALARY REMAINING (ESTIMATE)" (`text-[11px] font-semibold text-slate-500 uppercase tracking-wider`).
       - Standard Value: `PKR 55,000` in bold emerald font-mono.
       - Subtitle: `Salary − Outflows` formula indicator.
  4. *Excess Outflow Warning Banner (When Outflows > Salary):*
     - Container: `bg-amber-50 border border-amber-200/90 rounded-2xl p-4 text-amber-900 flex items-start gap-3 shadow-xs mt-4`.
     - Icon: `AlertTriangleIcon` in `text-amber-600 shrink-0 mt-0.5`.
     - Display: Remaining card renders **`PKR 0`** in amber; banner displays: *"Your recorded expenses and savings exceed this period's recorded salary by PKR 15,000. Display remaining: PKR 0 to prevent misleading spendable figures."*
  5. *Health Ratios Strip:*
     - Gauge cards: Savings Rate (`20.0%`, green badge), Expense Ratio (`61.7%`, neutral badge), Fixed Overhead Ratio (`40.0%`, neutral badge).
  6. *Category Envelope Burn Overview:*
     - Clean progress bars with `bg-slate-100` tracks and `bg-slate-800` (within budget) or `bg-amber-500` (over budget) fills.
  7. *Section B (Historical Aggregate Analysis):*
     - Standardized Range Pills: `[ Last 3 Months ]`, `[ Last 6 Months (Active) ]`, `[ Last 12 Months ]`, `[ All Time ]`.
     - Active Pill: `bg-slate-900 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-xs`.
     - Metric cards: Total Salary, Total Expenses, Total Savings, Monthly Averages, and Aggregate Savings Rate.
  8. *Mobile Floating Action Button (Approved Decision 3.2-1):*
     - Visible strictly on mobile viewports: fixed at `bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-950/20 flex items-center justify-center hover:bg-emerald-700 active:scale-95 transition-all`.
     - Icon: $24\times 24\text{px}$ `PlusIcon`.
     - Accessible: `aria-label="Log new expense"`.

---

### Screen 06: Salary Management & Period Activation (`/salary`)
- **Route:** `/salary`
- **Layout:** Split layout on desktop (Activation form on top/left, historical table on bottom/right; stacked on mobile).
- **Component Anatomy & Styling:**
  1. *Financial Period Activation Card:*
     - `bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs`.
     - Header: "Record Primary Salary & Activate Period" with wallet icon.
     - Calendar Month Selector: Month dropdown (1–12) and Year input/picker. (Authoritative period boundary).
     - Net Salary Input: `h-11 w-full rounded-lg border border-slate-300 font-mono text-base font-semibold px-3.5 text-slate-900`.
     - Employer / Income Source: Text field (`Systems Ltd`).
     - Payment Date: Date picker field (chronological ledger order only; does not override period boundary).
     - Primary Action: `Save Primary Salary & Activate Period` (`bg-emerald-600 text-white font-semibold rounded-lg h-11 px-6 shadow-xs`).
  2. *Single Primary Salary Notice (If Month Has Salary):*
     - Subtle slate banner: *"October 2026 already has a recorded salary. Editing this record will update this period's snapshot without modifying other months."*
  3. *Historical Salary Ledger Table:*
     - Table Container: `bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs`.
     - Header Row: `bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider py-3.5 px-4`.
     - Data Rows: `border-b border-slate-100 hover:bg-slate-50/70 transition-colors py-3.5 px-4 text-sm`.
     - Status Badge: `Active Period` (`bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-full px-2 py-0.5 text-xs font-semibold`) vs. `Historical` (`bg-slate-100 text-slate-700 rounded-full px-2 py-0.5 text-xs`).
     - Actions: `Edit` button (`text-xs text-slate-600 hover:text-emerald-700 font-semibold`) and `Delete` button (`text-xs text-slate-400 hover:text-rose-600 font-medium`).

---

### Screen 07: Zero-Based Budget Allocation (`/budget`)
- **Route:** `/budget`
- **Layout:** Full workspace grid inside `AppShell` (`max-w-7xl mx-auto space-y-6 pb-24 lg:pb-8`).
- **Component Anatomy & Styling:**
  1. *The ZBB Equalizer Banner (Top Anchor):*
     - Container: `bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs sticky top-20 z-20 backdrop-blur-md`.
     - Metric Layout:
       - `Recorded Salary: PKR 300,000` (Bold dark slate font-mono).
       - `- Total Planned Allocations: PKR 300,000` (Bold indigo font-mono).
       - `= Unallocated Budget Pool: PKR 0` (Large bold font-mono).
     - Status Badge:
       - Balanced (`Pool == 0`): `bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5`. Text: *"Zero-Based Budget Balanced! Every rupee has a purpose."*
       - Under-Allocated (`Pool > 0`): `bg-indigo-50 text-indigo-800 border border-indigo-200/60 px-3 py-1 rounded-full text-xs font-semibold`. Text: *"PKR X remaining to allocate."*
       - Over-Allocated (`Pool < 0`): `bg-amber-50 text-amber-800 border border-amber-200/60 px-3 py-1 rounded-full text-xs font-semibold`. Text: *"Over-allocated by PKR X. Reduce planned envelopes to balance."*
  2. *Category Allocation Sections (14 Pre-Seeded Categories):*
     - Fixed Living Costs Section: Rent/Housing, Utilities, Tuition, Healthcare, Groceries.
     - Savings Envelopes Section: Emergency Reserve, Long-Term Wealth.
     - Variable Lifestyle Section: Dining, Apparel, Entertainment, Personal Care.
     - Per-Category Envelope Row:
       - Left: Category icon ($20\text{px}$) + Label (`text-sm font-semibold text-slate-900`).
       - Middle: Planned Envelope Input (`h-10 w-36 rounded-lg border border-slate-300 font-mono text-sm px-3 text-right`).
       - Right: Actual spend to date + remaining envelope limit + visual progress bar.
  3. *Actions:* Primary button `Save Budget Plan` (`bg-emerald-600 text-white font-semibold rounded-lg h-10 px-5 shadow-xs`), secondary button `Copy Previous Month Envelopes`.
  4. *Sequential Gating State:* If selected period lacks recorded salary, entire allocation grid is disabled and displays the canonical gating alert: *"Record salary for [Month Year] to unlock zero-based budgeting."*

---

### Screen 08: Expense Tracker & Outflows Ledger (`/expenses`)
- **Route:** `/expenses`
- **Layout:** Standard workspace view with summary strip, filter toolbar, and table ledger.
- **Component Anatomy & Styling:**
  1. *Header & Action Strip:*
     - Title: "Expense Tracker" + authoritative period badge (`Financial Period: October 2026`).
     - Summary strip: Total Monthly Spend (`PKR 185,000`), Fixed total (`PKR 120,000`), Variable total (`PKR 65,000`).
     - Desktop/Tablet Primary Button: `+ Log Expense` (`bg-slate-900 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-xs`).
  2. *Filter Toolbar:*
     - Search field: Input with left magnifying glass icon (`h-10 rounded-lg border-slate-300 text-sm`).
     - Category dropdown: Select component pre-seeded with 14 categories.
     - Classification filter: 3-way toggle pill (`All`, `Fixed`, `Variable`).
  3. *Expenses Ledger Table (Desktop & Tablet):*
     - Headers: Date, Description, Category, Type Badge, Amount, Actions.
     - Classification Badges: `Fixed` (`bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-medium`) vs. `Variable` (`bg-rose-50 text-rose-700 px-2 py-0.5 rounded text-xs font-medium`).
     - Amount Column: `text-right font-mono font-semibold text-slate-900`.
  4. *Mobile Stacked List Cards (Viewports $< 640\text{px}$):*
     - Replaces wide tables with clean card containers:
       - Top Row: Description (`text-sm font-semibold text-slate-900`) and Amount (`font-mono text-base font-bold text-slate-900`).
       - Bottom Row: Date (`text-xs text-slate-400`), Category badge, Type badge, and small `Edit` / `Delete` links.
  5. *Mobile Floating Action Button (Approved Decision 3.2-1):*
     - Fixed at `bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-emerald-600 text-white shadow-lg flex items-center justify-center`.
  6. *Log Expense Modal Dialog:*
     - Modal Overlay: `fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4`.
     - Container: `bg-white rounded-2xl border border-slate-200 p-6 max-w-lg w-full shadow-2xl space-y-4`.
     - Period Context Badge: Read-only chip `Financial Period: October 2026 (Authoritative)`.
     - Amount Input: Large font-mono decimal input with static currency prefix.
     - Type Radio Toggle: Segmented button for `Fixed` vs. `Variable`.
     - Category Selector: 14 pre-seeded categories with icons.
     - Date Picker & Description input.
     - Action Buttons: `Save Expense` (Emerald primary) and `Cancel` (Slate secondary).
  7. *Sequential Gating Invariant:* If month has no salary, button is disabled; gating card renders redirecting user to `/salary`.

---

### Screen 09: Savings Goals & Emergency Reserves (`/savings`)
- **Route:** `/savings`
- **Layout:** Standard workspace grid (`max-w-7xl mx-auto space-y-6 pb-24 lg:pb-8`).
- **Component Anatomy & Styling:**
  1. *Emergency Reserve Showcase Card (Top Hero Widget):*
     - Container: `bg-white border-2 border-emerald-600/30 rounded-2xl p-6 sm:p-7 shadow-xs relative overflow-hidden`.
     - Top Accent: Thin emerald top border strip (`h-1.5 w-full bg-emerald-600 absolute top-0 left-0`).
     - Header: "Emergency Reserve Fund" with shield icon + "Primary Financial Resilience Anchor".
     - Metric Layout:
       - Runway Indicator: `4.2 of 6.0 Months Secured` in large bold font-mono (`text-2xl sm:text-3xl font-bold text-slate-900`).
       - Monthly Fixed Baseline: `PKR 120,000/mo` (derived from fixed obligations).
       - Total Target Goal: `PKR 720,000` (6-month multiplier).
       - Accumulated Balance: `PKR 480,000` (66.7% funded).
     - Progress Bar: Thick $12\text{px}$ track in `bg-slate-100 rounded-full`, filled in `bg-emerald-600 rounded-full` with subtle glow.
  2. *Savings Goals Card Grid:*
     - 3 columns desktop, 2 tablet, 1 mobile (`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`).
     - Card Base: `bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between`.
     - Content: Goal title, target amount, accumulated amount, progress circle, and direct `+ Record Contribution` action.
  3. *Period Contributions Audit Table:*
     - Dedicated ledger showing actual savings contributions deposited during the selected Financial Period.
     - Non-Expense Disclaimer Notice: *"Notice: Savings contributions increase your goal balance and period savings rate. They are strictly NEVER added to expenses."*
  4. *Record Contribution Modal Dialog:*
     - Fields: Target Goal selector, Contribution Amount (`MonetaryInput`), Deposit Date, Notes.
     - Gated by recorded salary in active period.

---

### Screen 10: Historical Reports & Multi-Period Analysis (`/reports`)
- **Route:** `/reports`
- **Layout:** Analytical reporting layout (`max-w-7xl mx-auto space-y-6 pb-24 lg:pb-8`).
- **Component Anatomy & Styling:**
  1. *Header & Range Selector:*
     - Title: "Financial Reports & Multi-Period Analysis".
     - Subtitle: "Macro evaluation across completed Financial Periods."
     - Range Pill Group: `[ Last 3 Months ]`, `[ Last 6 Months (Active) ]`, `[ Last 12 Months / 1 Year ]`, `[ All Time ]`.
  2. *Multi-Period Aggregate KPI Band:*
     - 4 Cards: Total Recorded Salary, Total Actual Expenses, Total Actual Savings, and Aggregate Savings Rate ($\frac{\text{Total Savings}}{\text{Total Salary}} \times 100$).
  3. *Averages Summary Strip:*
     - `bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-700`.
     - Displays: Average Monthly Salary, Average Monthly Expenses, Average Monthly Savings.
  4. *Period Comparison Table (Desktop & Tablet):*
     - Columns: Financial Period, Recorded Salary, Actual Expenses, Actual Savings, Savings Rate (%), Net Remaining.
     - Tabular numbers in font-mono; sorted chronologically descending.
  5. *Mobile Transformation:*
     - Period comparison table transforms into stacked summary cards per month on mobile screens.
  6. *Post-MVP Boundary Teaser:*
     - Discreet, non-intrusive container: *"Advanced multi-variable trend charts and multi-tab CSV export are scheduled for Post-MVP releases."*

---

### Screen 11: User Preferences & Settings (`/settings`)
- **Route:** `/settings`
- **Layout:** Form settings layout (`max-w-4xl mx-auto space-y-6 pb-24 lg:pb-8`).
- **Component Anatomy & Styling:**
  1. *Profile Information Section:*
     - Full Name input (editable), Email Address input (read-only in MVP with `bg-slate-50 text-slate-500 cursor-not-allowed`).
  2. *Financial Preferences Section:*
     - Base Currency Selector: Radio cards with PKR default, USD, EUR, GBP, AED, SAR.
     - Notice: *"Changing currency updates display symbols across all ledgers. It does not perform foreign exchange conversion."*
     - Target Monthly Net Income Benchmark input.
     - Emergency Fund Cushion Target Horizon selector (3, 6, 9, 12 months).
     - Save Button: `Save Financial Preferences` (`bg-emerald-600 text-white font-semibold rounded-lg h-10 px-5 shadow-xs`).
  3. *Session Management Section:*
     - `bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex items-center justify-between`.
     - Label: "End Session" + "Sign out of your account on this device."
     - Action: `Sign Out of Fintrack` (`border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg px-4 py-2 text-sm font-semibold`).
     - App Version: `Fintrack v2.0.0 (Canonical MongoDB Architecture)`.

---

## 20. Responsive UX, Touch Ergonomics & Safe-Area Insets

To ensure high-fidelity ergonomic standards across all mobile and touch devices:
1. **Minimum Touch Target Dimensions:** Every interactive button, selector, table action icon, and dropdown option enforces a minimum clickable bounding box of **$44 \times 44\text{px}$** (`min-h-[44px] min-w-[44px] flex items-center justify-center`).
2. **Mobile Scroll Container Anti-Overlap (FAB Clearance):** The mobile layout on `/dashboard` and `/expenses` applies **`pb-24`** ($96\text{px}$ bottom padding) to the main scroll view. This ensures the Floating Action Button (FAB) at `bottom-6 right-6` never obscures the final card, data table row, or pagination controls.
3. **Safe-Area Inset Handling:** All sticky headers and fixed buttons specify `pb-[env(safe-area-inset-bottom)]` and `pt-[env(safe-area-inset-top)]` to prevent collision with iOS Home Indicator bars and notch cameras.
4. **Virtual Keyboard Ergonomics:** All monetary inputs specify `inputMode="decimal"` and `step="0.01"` to trigger the numeric decimal keypad on iOS and Android virtual keyboards.

---

## 21. Financial UX & Integrity Verification

The high-fidelity specifications strictly preserve all foundational financial principles approved in Phase 1 v2.0.0 and Phase 2 v2.0.0:
1. **Authoritative Calendar Month Context:** The Financial Period context is anchored in the persistent top header across every authenticated screen. The system never infers the period from payment dates or expense timestamps.
2. **Sequential Record Gating (`Period → Salary → Outflows`):** If a user selects a month with zero recorded salary, all expense creation forms, savings contribution dialogs, and budget envelope editors are disabled, displaying the canonical gating notice redirecting to `/salary`.
3. **Zero-Based Budgeting Integrity:** Planned envelope caps in `/budget` are partitioned against the Unallocated Budget Pool (`Income - Allocations = 0`). Planned allocations are visually distinct from actual spend and never deduct money from stored salary.
4. **Savings Non-Expense Accounting:** Savings contributions increment goal balances and the monthly savings rate while decrementing remaining salary. They are strictly never added to total monthly expenses.
5. **Excess Outflow Presentation Rule:** When actual expenses and actual savings exceed recorded salary:
   - The signed arithmetic value is preserved internally for calculation precision;
   - The primary Remaining display renders **`PKR 0`**;
   - An explicit amber/rose warning banner explains the exact excess outflow amount.
6. **Isolated Historical Recomputation:** Past months remain fully editable; editing an older month recalculates only that month's snapshot and cross-period raw aggregates without mutating neighboring months.
7. **Absolute Zero Banking Features:** No bank accounts, checking accounts, bank balances, automated screen scraping, internal transfers, or salary Pending/Received states exist in any view.

---

## 22. Design Governance, Open Decisions & Uncertainty Log

### Category A: Confirmed Requirements (Approved in Phase 1 & 2 Baselines)
- Calendar-month Financial Period model.
- Sequential outflow gating (`Period → Salary → Expenses / Savings`).
- Single primary recorded net salary per month.
- Zero-Based Budgeting model (`Income - Allocations = 0`).
- Non-expense accounting for savings contributions.
- Standardized historical reporting windows (Last 3M, 6M, 12M, All Time).
- Approved Decision 3.2-1: Mobile Quick Action uses Floating Action Button (FAB).
- Approved Decision 3.2-2: Historical Period Indicator uses subtle Neutral Banner.

### Category B: High-Fidelity Design Specifications Finalized in Step 3.3
- Exact Geist Sans and Geist Mono typography scale and line heights.
- Tailwind CSS v4 color tokens and semantic domain mappings (Emerald for income/savings, Rose for expenses, Indigo for planned budgets, Amber for excess warnings, Slate for neutral historical banners).
- Exact component anatomy for cards, inputs, tables, badges, and modals.
- Mobile table-to-card transformations and $44\text{px}$ touch target compliance.

### Category C: Unresolved Open Decisions
- **Zero unresolved decisions.** All visual design and UX decisions for Step 3.3 are fully resolved, confirmed, and verified against the canonical Phase 1 and Phase 2 baselines.

---

## 23. Step 3.3 Verification & Sign-off

### PHASE 3 STEP 3.3 STATUS: COMPLETE (High-Fidelity UI Design Approved)

**Verification Checklist:**
1. [x] **Visual Design System Fully Defined:** Colors, typography scales, font weights, spacing, borders, shadows, buttons, inputs, cards, tables, badges, dialogs, and alerts codified.
2. [x] **All 11 MVP Screens Specified in High Fidelity:** Complete component anatomy, styling tokens, alignment, actions, and states documented for screens 01 through 11.
3. [x] **Responsive Behavior Specified:** Concrete desktop, tablet, and mobile adaptations defined for every screen.
4. [x] **Approved Decisions Formally Preserved:** Mobile FAB (Decision 3.2-1) and Neutral Historical Banner (Decision 3.2-2) seamlessly integrated.
5. [x] **Mandatory Financial UX Rules Preserved:** 100% compliant with Phase 1 v2.0.0 and Phase 2 v2.0.0 domain models.
6. [x] **Zero Code Mutations:** Verified that no application code, UI components, database models, or API routes were modified.

---

## 24. Recommended Next Action

With Step 3.3 completed and approved, proceed sequentially to **Phase 3 — Step 3.4: Component Inventory & Design System Documentation** to create the final component catalog, prop interface specifications, and visual design token documentation before concluding Phase 3. Do NOT modify application code or database schemas.

