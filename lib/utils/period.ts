/**
 * Financial Period utilities for parsing, validating, and formatting
 * calendar-month financial boundaries (YYYY-MM).
 */

export interface ParsedFinancialPeriod {
  year: number;
  month: number;
  periodString: string;
  isHistorical: boolean;
}

const PERIOD_REGEX = /^(\d{4})-(0[1-9]|1[0-2])$/;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Gets the current system calendar month as default period.
 */
export function getCurrentCalendarPeriod(): {
  year: number;
  month: number;
  periodString: string;
} {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12
  const monthStr = month < 10 ? `0${month}` : `${month}`;
  return {
    year,
    month,
    periodString: `${year}-${monthStr}`,
  };
}

/**
 * Validates and parses a financial period query string (e.g. "2026-10").
 * If invalid or absent, safely defaults to the current calendar month.
 * Automatically determines whether the period is in the past (historical).
 */
export function parseFinancialPeriod(
  periodParam?: string | null
): ParsedFinancialPeriod {
  const current = getCurrentCalendarPeriod();

  if (!periodParam || typeof periodParam !== 'string') {
    return {
      year: current.year,
      month: current.month,
      periodString: current.periodString,
      isHistorical: false,
    };
  }

  const trimmed = periodParam.trim();
  const match = trimmed.match(PERIOD_REGEX);

  if (!match) {
    return {
      year: current.year,
      month: current.month,
      periodString: current.periodString,
      isHistorical: false,
    };
  }

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);

  // Check if historical: strictly before current calendar month
  const isHistorical =
    year < current.year || (year === current.year && month < current.month);

  return {
    year,
    month,
    periodString: `${year}-${match[2]}`,
    isHistorical,
  };
}

/**
 * Formats period into human-friendly label (e.g. 10, 2026 -> "October 2026").
 */
export function formatPeriodName(month: number, year: number): string {
  const safeMonth = Math.max(1, Math.min(12, month));
  return `${MONTH_NAMES[safeMonth - 1]} ${year}`;
}
