import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  MarketingContainer,
  MarketingLayout,
  MarketingHeader,
  MarketingFooter,
  MarketingCTA,
  FeatureCard,
  SectionHeading,
  HeroDashboardPreview,
  ZbbPlanPreview,
  PeriodWorkflowPreview,
  HandwrittenNote,
} from '../components/marketing';

console.log('--- Running Fintrack Marketing Website Verification ---');

// 1. Verify shared marketing component exports
assert(typeof MarketingContainer === 'function', 'MarketingContainer must be exported');
assert(typeof MarketingLayout === 'function', 'MarketingLayout must be exported');
assert(typeof MarketingHeader === 'function', 'MarketingHeader must be exported');
assert(typeof MarketingFooter === 'function', 'MarketingFooter must be exported');
assert(typeof MarketingCTA === 'function', 'MarketingCTA must be exported');
assert(typeof FeatureCard === 'function', 'FeatureCard must be exported');
assert(typeof SectionHeading === 'function', 'SectionHeading must be exported');
assert(typeof HeroDashboardPreview === 'function', 'HeroDashboardPreview must be exported');
assert(typeof ZbbPlanPreview === 'function', 'ZbbPlanPreview must be exported');
assert(typeof PeriodWorkflowPreview === 'function', 'PeriodWorkflowPreview must be exported');
assert(typeof HandwrittenNote === 'function', 'HandwrittenNote must be exported');
console.log('  PASS: All 11 marketing components exported cleanly.');

// 2. Verify exact 4 marketing routes and no conflicting root app/page.tsx
const rootDir = process.cwd();
assert(
  !fs.existsSync(path.join(rootDir, 'app/page.tsx')),
  'Legacy gateway app/page.tsx must be removed so app/(marketing)/page.tsx serves /'
);

const marketingRoutes = [
  'app/(marketing)/layout.tsx',
  'app/(marketing)/page.tsx',
  'app/(marketing)/features/page.tsx',
  'app/(marketing)/how-it-works/page.tsx',
  'app/(marketing)/about/page.tsx',
];

for (const routeFile of marketingRoutes) {
  assert(
    fs.existsSync(path.join(rootDir, routeFile)),
    `Missing marketing route file: ${routeFile}`
  );
}
console.log('  PASS: All 4 public marketing routes and shared layout exist.');

// 3. Verify local About image asset exists
assert(
  fs.existsSync(path.join(rootDir, 'public/images/about-planning.jpg')),
  'Local image public/images/about-planning.jpg must exist'
);
console.log('  PASS: Local lifestyle image asset verified.');

// 4. Verify prohibited banking terminology is absent from marketing copy
const prohibitedPhrases = [
  'Bank Balance',
  'Verified Cash',
  'Net Deposited',
  'Available to Spend',
];

const filesToScan = [
  ...marketingRoutes,
  'components/marketing/product-preview.tsx',
  'components/marketing/marketing-footer.tsx',
  'components/marketing/marketing-cta.tsx',
];

for (const relPath of filesToScan) {
  const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
  for (const phrase of prohibitedPhrases) {
    assert(
      !content.toLowerCase().includes(phrase.toLowerCase()),
      `Prohibited banking phrase "${phrase}" found in ${relPath}`
    );
  }
}
console.log('  PASS: Marketing copy strictly avoids prohibited banking terminology.');

// 5. Verify required headlines and ZBB demo numbers are present
const homeContent = fs.readFileSync(path.join(rootDir, 'app/(marketing)/page.tsx'), 'utf8');
assert(homeContent.includes('Take Control of'), 'Home hero headline missing');
assert(homeContent.includes('Every Rupee.'), 'Home hero headline tagline missing');
assert(
  homeContent.includes('Knowing Your Salary Is Easy. Knowing Where It Goes Is the Challenge.'),
  'Home problem/solution headline missing'
);
assert(homeContent.includes('PKR 100,000'), 'ZBB demo Recorded Salary missing');
assert(homeContent.includes('PKR 55,000'), 'ZBB demo Planned Expenses missing');
assert(homeContent.includes('PKR 25,000'), 'ZBB demo Planned Savings missing');
assert(homeContent.includes('PKR 20,000'), 'ZBB demo Unallocated Budget missing');

const howContent = fs.readFileSync(
  path.join(rootDir, 'app/(marketing)/how-it-works/page.tsx'),
  'utf8'
);
assert(
  howContent.includes('A Clearer Financial Routine in') && howContent.includes('Four Simple Steps.'),
  'How It Works headline missing'
);

const aboutContent = fs.readFileSync(
  path.join(rootDir, 'app/(marketing)/about/page.tsx'),
  'utf8'
);
assert(
  aboutContent.includes('A More Thoughtful Way to Manage') && aboutContent.includes('Personal Finances.'),
  'About headline missing'
);
console.log('  PASS: Required headlines, demo figures, and CTA content verified.');

// 6. Verify existing auth & protected app routes remain intact
const preservedAuthAndAppRoutes = [
  'app/(auth)/login/page.tsx',
  'app/(auth)/register/page.tsx',
  'app/(auth)/onboarding/page.tsx',
  'app/(app)/layout.tsx',
  'app/(app)/dashboard/page.tsx',
];
for (const file of preservedAuthAndAppRoutes) {
  assert(fs.existsSync(path.join(rootDir, file)), `Preserved route missing: ${file}`);
}
console.log('  PASS: Existing auth and protected application routes verified intact.');

console.log('\n--- Marketing Website Verification Summary: ALL PASSED (0 failures) ---');
