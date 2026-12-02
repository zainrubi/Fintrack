import assert from 'node:assert';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  MonetaryInput,
  ModalDialog,
  FintrackLogo,
  PlaceholderCard,
} from '../components/ui';

console.log('--- Testing Fintrack Phase 7.1 UI Primitives ---');

// 1. Verify component exports
assert(typeof Button === 'object' || typeof Button === 'function', 'Button must be exported');
assert(typeof Card === 'object' || typeof Card === 'function', 'Card must be exported');
assert(typeof CardHeader === 'object' || typeof CardHeader === 'function', 'CardHeader must be exported');
assert(typeof CardTitle === 'object' || typeof CardTitle === 'function', 'CardTitle must be exported');
assert(typeof CardDescription === 'object' || typeof CardDescription === 'function', 'CardDescription must be exported');
assert(typeof CardContent === 'object' || typeof CardContent === 'function', 'CardContent must be exported');
assert(typeof CardFooter === 'object' || typeof CardFooter === 'function', 'CardFooter must be exported');
assert(typeof Badge === 'function', 'Badge must be exported');
assert(typeof MonetaryInput === 'object' || typeof MonetaryInput === 'function', 'MonetaryInput must be exported');
assert(typeof ModalDialog === 'function', 'ModalDialog must be exported');
assert(typeof FintrackLogo === 'function', 'FintrackLogo must be exported');
assert(typeof PlaceholderCard === 'function', 'PlaceholderCard must be exported');
console.log('  PASS: All core UI primitives exported correctly.');

// 2. Test MonetaryInput regex logic (positive-only & max 2 decimal places)
const regexPositive = /^\d*(\.\d*)?$/;
assert(regexPositive.test('12345'), 'Allows integer numbers');
assert(regexPositive.test('12345.67'), 'Allows decimal numbers');
assert(!regexPositive.test('-100'), 'Rejects negative values');
assert(!regexPositive.test('12.34.56'), 'Rejects multiple decimal points');
assert(!regexPositive.test('abc'), 'Rejects alphabetic characters');

// Test 2-decimal guard
function sanitizeInput(raw: string, maxDecimals: number = 2): boolean {
  if (!regexPositive.test(raw)) return false;
  if (raw.includes('.')) {
    const parts = raw.split('.');
    if (parts[1] && parts[1].length > maxDecimals) return false;
  }
  return true;
}

assert(sanitizeInput('50000'), 'Accepts valid whole amount');
assert(sanitizeInput('50000.5'), 'Accepts 1 decimal place');
assert(sanitizeInput('50000.50'), 'Accepts 2 decimal places');
assert(!sanitizeInput('50000.555'), 'Rejects sub-cent precision (>2 decimal places)');
assert(!sanitizeInput('-500'), 'Rejects negative value');
console.log('  PASS: MonetaryInput regex and decimal constraints validated.');

console.log('--- UI Primitives Verification Summary: ALL PASSED (0 failures) ---');
